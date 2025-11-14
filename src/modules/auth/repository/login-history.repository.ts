import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { LoginHistory } from "src/common/schemas";
import { Model } from 'mongoose';

@Injectable()
export class LoginHistoryRepository {
    constructor(
        @InjectModel(LoginHistory.name) private readonly appUser: Model<LoginHistory>,
    ) { }

  async create(createDto): Promise<LoginHistory | null> {
        try {
            return await this.appUser.create(createDto);
        } catch (error) {
            throw new InternalServerErrorException(error.message);
        }
    }
    
  }