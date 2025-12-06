import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { diskStorage } from 'multer';
import { promises as fs } from 'fs';
import { extname, join } from 'path';
import * as ffmpeg from 'fluent-ffmpeg';
const ffmpegPath = require('ffmpeg-static'); // ✅ Use require instead of import
ffmpeg.setFfmpegPath(ffmpegPath);
import * as path from 'path';


interface documentsData {
  url: string;
  
  name: string;

  path: string;

  size: string;

  type: string;
}

@Injectable()
export class FileUploadService {
  getStorage(destinationPath: string) {
    return diskStorage({
      destination: (req, file, cb) => {
        const userId = req.body._id ? req.body._id : req.body.name; // Use `_id`, fallback to 'default' if missing
        const folderPath = join(
          __dirname,
          '../../public',
          destinationPath,
          userId,
        );
        fs.mkdir(folderPath, { recursive: true }); // Ensure folder exists
        cb(null, folderPath);
      },
      filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, `${uniqueSuffix}${extname(file.originalname)}`);
      },
    });
  }

  fileUpload(file, path): Promise<string | undefined> {
    return file.mv(path, (err) => {
      if (!err) {
        return path;
      } else return '';
    });
  }

  folderexists(destinationPath, id) {
    const folderPath = join(__dirname, '../../public', destinationPath, id);
    // if (!fs.exi(folderPath)) {
    fs.mkdir(folderPath, { recursive: true });
    // }
  }

  async saveFilesLocally(
    rootPath: string,
    files: Express.Multer.File[], fileNames: string[]
  ): Promise<documentsData[]> {
    try {
      if (!files || files.length === 0) {
        return [];
      }

      await fs.mkdir(rootPath, { recursive: true });

      const uploadedFiles: any[] = [];

      for (const [index, file] of files.entries()) {
        const fileType = file.mimetype.split('/')[1];
        const fileName = fileNames?.length ? fileNames[index] : Date.now() + '-' + Math.round(Math.random() * 1e9);
        const filePath = `${rootPath}/${fileName}.${fileType}`;
        // Save file to disk
        await fs.writeFile(filePath, file.buffer);

        let fileSize: string;
        const sizeInKB = file.size / 1024;
        const sizeInMB = sizeInKB / 1024;

        if (sizeInMB >= 1) {
          fileSize = `${sizeInMB.toFixed(2)} MB`;
        } else {
          fileSize = `${sizeInKB.toFixed(2)} KB`;
        }

        // Store file path
        uploadedFiles.push({
          name: fileName,
          url: filePath,
          size: fileSize,
          type: fileType,
        });
      }

      return uploadedFiles;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }



async saveVideosLocally(
  rootPath: string,
  files: Express.Multer.File[],
  fileNames?: string[],
): Promise<documentsData[]> {
  if (!files || files.length === 0) return [];

  try {
    await fs.mkdir(rootPath, { recursive: true });

    const uploadedVideos: documentsData[] = [];

    for (const [index, file] of files.entries()) {
      const fileType = file.mimetype.split('/')[1].toLowerCase();
      const allowedTypes = ['mp4', 'mov', 'avi', 'mkv', 'webm'];
      if (!allowedTypes.includes(fileType)) {
        throw new HttpException(`Unsupported video format: ${fileType}`, HttpStatus.BAD_REQUEST);
      }

      const fileName = fileNames?.[index] ?? `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      const videoPath = path.join(rootPath, `${fileName}.${fileType}`);
      const thumbPath = path.join(rootPath, `${fileName}-thumb.jpg`);

      // Save video
      await fs.writeFile(videoPath, file.buffer);

      // Generate thumbnail
      await this.generateVideoThumbnail(videoPath, thumbPath);

      // Calculate size
      const sizeInMB = file.size / (1024 * 1024);
      const fileSize = sizeInMB >= 1
        ? `${sizeInMB.toFixed(2)} MB`
        : `${(file.size / 1024).toFixed(2)} KB`;

        const normalizedVideoPath = videoPath.replace(/\\/g, '/');
        const normalizedThumbPath = thumbPath.replace(/\\/g, '/');


      uploadedVideos.push({
        name: fileName,
        url: normalizedVideoPath,
        path: normalizedThumbPath,
        size: fileSize,
        type: fileType,
      });
    }

    return uploadedVideos;

  } catch (error) {
    throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
  }
}

// Refactored thumbnail generator
private async generateVideoThumbnail(videoPath: string, thumbPath: string): Promise<void> {
  const folder = path.dirname(thumbPath);
  const file = path.basename(thumbPath);

  // return new Promise((resolve, reject) => {
  //   ffmpeg(videoPath)
  //     .on('end', () => resolve())
  //     .on('error', reject)
  //     .screenshots({
  //       count: 1,
  //       folder,
  //       filename: file,
  //       timemarks: ['1'], // 1 second
  //       size: '320x?'
  //     });
  // });
  //  return new Promise((resolve, reject) => {
  //   ffmpeg(videoPath)
  //     .on('end', () => resolve())
  //     .on('error', reject)
  //     .screenshots({
  //       count: 1,
  //       folder,
  //       filename: file,
  //       timemarks: ['00:00:01'], // 1 second
  //       size: '1280x?',           // higher resolution
  //       // Set JPEG quality
  //       // filename: file.replace(/\.[^/.]+$/, ".jpg"),
  //     })
  //     .outputOptions(['-qscale:v 2']); // lower value = higher quality (1-31)
  // });

  return new Promise((resolve, reject) => {
    ffmpeg(videoPath)
      .on('end', () => resolve())
      .on('error', reject)
      .screenshots({
        count: 1,
        folder,
        filename: file,
        timemarks: ['00:00:01'], // capture at 1 second
        // Do NOT set 'size' → keeps original video resolution
      })
      .outputOptions(['-qscale:v 2']); // high-quality JPEG
  });
}
  /**
   * Delete a file from local storage
   * @param filePath - Path of the file to delete
   */
  async deleteFile(filePath: string): Promise<void> {
    try {
      await fs.unlink(filePath);
    } catch (error) {
      console.error(`Error deleting file: ${filePath}`, error);
    }
  }

  async documentsUpload(
    rootPath: string,
    filenameList: string[],
    files: Express.Multer.File[],
  ): Promise<documentsData[]> {
    try {
      if (!files || files.length === 0) {
        return [];
      }

      await fs.mkdir(rootPath, { recursive: true });

      const uploadedFiles: any[] = [];

      for (let i = 0; i < files.length; i++) {
        const fileType = files[i].mimetype.split('/')[1];
        const fileName = filenameList[i];
        const filePath = `${rootPath}/${fileName}.${fileType}`;
        // Save file to disk
        await fs.writeFile(filePath, files[i].buffer);

        let fileSize: string;
        const sizeInKB = files[i].size / 1024;
        const sizeInMB = sizeInKB / 1024;

        if (sizeInMB >= 1) {
          fileSize = `${sizeInMB.toFixed(2)} MB`;
        } else {
          fileSize = `${sizeInKB.toFixed(2)} KB`;
        }

        // Store file path
        uploadedFiles.push({
          name: fileName,
          path: filePath,
          size: fileSize,
          type: fileType,
        });
      }

      return uploadedFiles;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
