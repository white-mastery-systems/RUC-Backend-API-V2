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

  /**
   * Generate a unique filename suffix using timestamp and random number
   * Format: DDMMYYYYHHmmss_milliseconds
   */
  private generateUniqueSuffix(): string {
    const now = new Date();
    const dateTimeString =
      String(now.getDate()).padStart(2, '0') +
      String(now.getMonth() + 1).padStart(2, '0') +
      now.getFullYear() +
      String(now.getHours()).padStart(2, '0') +
      String(now.getMinutes()).padStart(2, '0') +
      String(now.getSeconds()).padStart(2, '0') + '_' +
      now.getMilliseconds() + '_' +
      Math.round(Math.random() * 1e4); // Added extra random number for uniqueness
    return dateTimeString;
  }

  /**
   * Extract base name and extension from a filename
   */
  private parseFileName(originalName: string, mimeType: string): { baseName: string; extension: string } {
    const lastDotIndex = originalName.lastIndexOf('.');
    const baseName = lastDotIndex !== -1
      ? originalName.substring(0, lastDotIndex)
      : originalName;

    const extension = lastDotIndex !== -1
      ? originalName.substring(lastDotIndex + 1)
      : mimeType.split('/')[1];

    return { baseName, extension };
  }

  async saveFilesLocally(
    rootPath: string,
    files: Express.Multer.File[],
    fileNames: string[]
  ): Promise<documentsData[]> {
    try {
      if (!files || files.length === 0) {
        return [];
      }

      await fs.mkdir(rootPath, { recursive: true });

      const uploadedFiles: any[] = [];

      for (const [index, file] of files.entries()) {
        // Get original name from fileNames array or from file.originalname
        const originalName = fileNames?.length && fileNames[index]
          ? fileNames[index]
          : file.originalname;

        // Parse the filename to get base name and extension
        const { baseName, extension } = this.parseFileName(originalName, file.mimetype);

        // Generate unique suffix
        const uniqueSuffix = this.generateUniqueSuffix();

        // Create final filename: originalname_uniquesuffix.extension
        const finalFileName = `${baseName}_${uniqueSuffix}`;
        const filePath = `${rootPath}/${finalFileName}.${extension}`;

        // Save file to disk
        await fs.writeFile(filePath, file.buffer);

        // Calculate file size
        let fileSize: string;
        const sizeInKB = file.size / 1024;
        const sizeInMB = sizeInKB / 1024;

        if (sizeInMB >= 1) {
          fileSize = `${sizeInMB.toFixed(2)} MB`;
        } else {
          fileSize = `${sizeInKB.toFixed(2)} KB`;
        }

        // Store file info
        uploadedFiles.push({
          name: finalFileName,
          url: filePath,
          size: fileSize,
          type: extension,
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

        // Get original name from fileNames array or from file.originalname
        const originalName = fileNames?.length && fileNames[index]
          ? fileNames[index]
          : file.originalname;

        // Parse the filename to get base name
        const { baseName } = this.parseFileName(originalName, file.mimetype);

        // Generate unique suffix
        const uniqueSuffix = this.generateUniqueSuffix();

        // Create final filename: originalname_uniquesuffix
        const finalFileName = `${baseName}_${uniqueSuffix}`;
        const videoPath = path.join(rootPath, `${finalFileName}.${fileType}`);
        const thumbPath = path.join(rootPath, `${finalFileName}-thumb.jpg`);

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
          name: finalFileName,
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
        // Get original name from filenameList or from file.originalname
        const originalName = filenameList?.length && filenameList[i]
          ? filenameList[i]
          : files[i].originalname;

        // Parse the filename to get base name and extension
        const { baseName, extension } = this.parseFileName(originalName, files[i].mimetype);

        // Generate unique suffix
        const uniqueSuffix = this.generateUniqueSuffix();

        // Create final filename: originalname_uniquesuffix.extension
        const finalFileName = `${baseName}_${uniqueSuffix}`;
        const filePath = `${rootPath}/${finalFileName}.${extension}`;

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
          name: finalFileName,
          path: filePath,
          size: fileSize,
          type: extension,
        });
      }

      return uploadedFiles;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}