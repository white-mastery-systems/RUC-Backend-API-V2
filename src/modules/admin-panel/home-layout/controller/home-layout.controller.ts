import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Delete,
  Request,
  ValidationPipe,
  BadRequestException,
  UploadedFiles,
  UseInterceptors, HttpException
} from '@nestjs/common';
import { ApiBody, ApiConsumes, ApiOperation, ApiExcludeEndpoint } from '@nestjs/swagger';
import { Auth, Permissions } from 'src/common/decorators';
import { TITLE } from 'src/common/constants';
import { IsMongoIdDto } from 'src/common/dtos';
import { AuthRequest } from 'src/common/interfaces';
import { HomeLayoutService } from '../service';
import {
  CreateHomeLayoutRequestDto,
  UpdateHomeLayoutRequestDto,
  SaveHomeLayoutSectionDto,
  UpdateHomeSectionParamsDto,
} from '../dto';
import { FilesInterceptor } from '@nest-lab/fastify-multer';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { extractValidationMessages } from 'src/utils';

@Auth()
@Controller('admin/home-layout')
export class HomeLayoutController {
  constructor(private readonly service: HomeLayoutService) { }


  @Get()
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ALL('Home Layout') })
  getAll() {
    return this.service.getAll();
  }

  @Permissions('Home_Layout:Edit')
  @Get(':id')
  @ApiExcludeEndpoint()
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ONE('Home Layout') })
  async findOne(@Param(ValidationPipe) { id }: IsMongoIdDto) {
    return this.service.findOne(id);
  }

  @Permissions('Home_Layout:Edit')
  @Post()
  @ApiExcludeEndpoint()
  @ApiOperation({ summary: TITLE.COMMON.CREATE('Home Layout') })
  createLayout(
    @Request() req: AuthRequest,
    @Body(ValidationPipe) body: CreateHomeLayoutRequestDto,
  ) {
    return this.service.createLayout(body, req.user.id);
  }

  @Permissions('Home_Layout:Edit')
  @Put()
  @ApiExcludeEndpoint()
  @ApiOperation({ summary: TITLE.COMMON.UPDATE('Home Layout') })
  updateLayout(
    @Request() req: AuthRequest,
    @Body(ValidationPipe) body: UpdateHomeLayoutRequestDto,
  ) {
    return this.service.updateLayout(body, req.user.id);
  }

  @Permissions('Home_Layout:Edit')
  @Patch(':id')
  @ApiExcludeEndpoint()
  @ApiOperation({ summary: TITLE.COMMON.STATUS_UPDATE('Home Layout') })
  async toggleStatus(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
    return this.service.toggleLayoutStatus(id, req.user.id);
  }

  @Permissions('Home_Layout:Delete')
  @Delete(':id')
  @ApiExcludeEndpoint()
  @ApiOperation({ summary: TITLE.COMMON.DELETE('Home Layout') })
  async delete(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
    return this.service.deleteLayout(id, req.user.id);
  }

  // ------------------ SECTION SAVE (Add / Update) ------------------
  @Permissions('Home_Layout:Edit')
  @Post('section')
  @ApiConsumes('multipart/form-data')
  @ApiBody({ description: 'Send data as JSON string + files', schema: { type: 'object' } })
  @UseInterceptors(FilesInterceptor('files'))
  async addSection(
    @Request() req: AuthRequest,
    @Body() formData: any,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    return this.handleSaveSection(req, formData, files, false);
  }

  @Permissions('Home_Layout:Edit')
  @Put('section')
  @ApiConsumes('multipart/form-data')
  @ApiBody({ description: 'Send data as JSON string + files', schema: { type: 'object' } })
  @UseInterceptors(FilesInterceptor('files'))
  async updateSection(
    @Request() req: AuthRequest,
    @Body() formData: any,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    return this.handleSaveSection(req, formData, files, true);
  }

  private async handleSaveSection(
    req: AuthRequest,
    formData: any,
    files: any[],
    isEdit: boolean
  ) {
    try {
      if (!formData.data || typeof formData.data !== 'string') {
        throw new BadRequestException('Invalid request payload');
      }

      formData.data = JSON.parse(formData.data);
      const dto = plainToInstance(SaveHomeLayoutSectionDto, formData.data);

      // ensure userId is set BEFORE validation
      (dto as any).userId = req.user.id;

      const errors = await validate(dto);
      if (errors.length) throw new BadRequestException(extractValidationMessages(errors).join(', '));

      const fileNames = formData.fileNames ? JSON.parse(formData.fileNames) : [];

      // small check: ensure files is array
      files = files ?? [];

      return isEdit
        ? this.service.updateSection(dto, fileNames, files, req.user.id)
        : this.service.createSection(dto, fileNames, files, req.user.id);
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new BadRequestException(error.message);
    }
  }


  // ------------------ SECTION STATUS & DELETE ------------------
  @Permissions('Home_Layout:Edit')
  @Patch('section/:id/:sectionId')
  @ApiOperation({ summary: TITLE.COMMON.STATUS_UPDATE('Section') })
  async toggleSectionStatus(
    @Request() req: AuthRequest,
    @Param(ValidationPipe) params: UpdateHomeSectionParamsDto,
  ) {
    return this.service.toggleSectionStatus(params.id, params.sectionId, req.user.id);
  }

  @Permissions('Home_Layout:Edit')
  @Delete('section/:id/:sectionId')
  @ApiOperation({ summary: TITLE.COMMON.DELETE('Section') })
  async deleteSection(
    @Request() req: AuthRequest,
    @Param(ValidationPipe) params: UpdateHomeSectionParamsDto,
  ) {
    return this.service.deleteSection(params.id, params.sectionId, req.user.id);
  }
}
