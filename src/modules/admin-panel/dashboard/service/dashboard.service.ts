import { HttpException, Injectable, InternalServerErrorException } from "@nestjs/common";
import { ObjectResponseDto } from "src/common/dtos";
import { MSG } from "src/common/constants";
import { AdminUserRepository } from "../../admin-users/repository";

@Injectable()
export class DashboardService{

    constructor(
        private readonly adminUserRepo: AdminUserRepository
    ){}

    // async getPatient(): Promise<ObjectResponseDto<any>>{
    //     try {
    //         const data = await this.patientRepo.getAll();
    //         if(!data) throw new InternalServerErrorException(MSG.ERROR.NOT_FOUND('patient'))
    //         return new ObjectResponseDto(MSG.COMMON.FETCH_ONE("Patient"), data)
    //     } catch (error) {
    //         throw new HttpException(error.message, error.status);
    //     }
    // }

    // async getApplication(findData): Promise<ObjectResponseDto<any>>{
    //     try {
    //         const data = await this.followupRepo.findAllByDate(findData);
    //         if(!data) throw new InternalServerErrorException(MSG.ERROR.NOT_FOUND('patient'))
    //         return new ObjectResponseDto(MSG.COMMON.FETCH_ONE("Application"), data)
    //     } catch (error) {
    //         throw new HttpException(error.message, error.status);
    //     }
    // }
    
    // async getAppUser(): Promise<ObjectResponseDto<any>>{
    //     try {
    //         const data = await this.appUserRepo.getAllUser();
    //         if(!data) throw new InternalServerErrorException(MSG.ERROR.NOT_FOUND('patient'))
    //         return new ObjectResponseDto(MSG.COMMON.FETCH_ONE("App user"), data)
    //     } catch (error) {
    //         throw new HttpException(error.message, error.status);
    //     }
    // }

}