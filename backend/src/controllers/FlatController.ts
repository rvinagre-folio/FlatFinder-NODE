import { Response, NextFunction } from "express";
import { AuthenticatedRequest as Request } from '../utils/types';
import { FlatService } from "../services/FlatService";
import { StatusCodes } from "http-status-codes";
import { flatSchema, createFlatSchema, flatQueryFilterSchema } from "../schemas/flat.schema";
import { CreateFlatDTO, FlatFilterParams, SortOption } from "../services/interfaces/IFlatService";
import { AppError } from "../utils/AppError";
import path from 'path';
import os from 'os';
import fs from 'fs/promises';
import { v4 as uuidv4 } from 'uuid';
import { imageQueue } from '../queues/image.queue';

const updateFlatSchema = flatSchema.partial();

export class FlatController {
  
  constructor (private flatService: FlatService) {}

  create = async (req: Request, res: Response, next: NextFunction) => {
    try{
      const data = createFlatSchema.parse(req.body);

      const dataDTO ={ 
        ...data,
        ownerId: req.user!.id,
      };
      
      const flat = await this.flatService.create(
        dataDTO ,
        req.user!
      );

      res.status(StatusCodes.CREATED).json({
        status: 'success',
        content: { flat }
      });

    } catch (err) {
      next(err);
    }
  }

  getAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const query = flatQueryFilterSchema.parse(req.query);

      const filters: FlatFilterParams = {
        ...query,
        dateAvailableStart: query.dateStart,
        dateAvailableEnd: query.dateEnd,
      };

      const flats = await this.flatService.findMany(filters, query.sort);
      
      res.status(StatusCodes.OK).json({
        status: 'success',
        content: { flats },
      });
    } catch (err) { 
      next(err); 
    }
}

  getMyFlats = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const query = flatQueryFilterSchema.parse(req.query);
      
      const filters: FlatFilterParams = {
        ...query,
        dateAvailableStart: query.dateStart,
        dateAvailableEnd: query.dateEnd,
        ownerId: req.user!.id
      };

      const flats = await this.flatService.findMany(filters, query.sort);

      res.status(StatusCodes.OK).json({
        status: 'success',
        content: { flats },
      });
    } catch (err) { 
      next(err); 
    }
}

  getMyFavorites = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const query = flatQueryFilterSchema.parse(req.query);
      
      const filters: FlatFilterParams = {
        ...query,
        dateAvailableStart: query.dateStart,
        dateAvailableEnd: query.dateEnd,
        favoritedByUserId: req.user!.id
      };
      
      const flats = await this.flatService.findMany(filters, query.sort);

      res.status(StatusCodes.OK).json({
        status: 'success',
        content: { flats },
      });
    } catch (err) { next(err); }
}

  getSingleFlat = async (req: Request, res: Response, next: NextFunction) => {
    try{
      const flat = await this.flatService.findById(req.params.id as string)
      res.status(StatusCodes.OK).json({
        status: 'success',
        content: { flat }
      });
    } catch (err) {
      next(err);
    }
  }

  update = async (req: Request, res: Response, next: NextFunction) => {
    try{
      const flatId = req.params.id as string;
      const data = updateFlatSchema.parse(req.body);

      const updatedFlat = await this.flatService.update(flatId, req.user!, data);

      res.status(StatusCodes.OK).json({
        status: 'success',
        content: { flat: updatedFlat }
      });

    } catch (err) {
      next(err);
    }
  }

  delete = async (req: Request, res: Response, next: NextFunction) => {
    try{
      const requestedId = req.params.id as string;
      await this.flatService.delete(requestedId, req.user!);
      res.status(StatusCodes.NO_CONTENT).send();
    } catch (err) {
      next(err);
    }
  }

  uploadImage = async (req: Request, res: Response, next: NextFunction) => {
    try {

      const flatId = req.params.id as string;
      const file = req.file;

      if (!file) {
        throw new AppError('File not Sent', StatusCodes.BAD_REQUEST);
      }

      const isMain = req.query.main === 'true';

      await this.flatService.addImage(flatId, req.user!.id, file.buffer,isMain);

      res.status(StatusCodes.CREATED).json({
        status: 'success',
        message: 'Loaded Image',
      });

    } catch(err) {
      next(err);
    }
  }
  
  addImage = async (req: Request, res: Response, next: NextFunction) => {
    try {

      const { id } = req.params;
      const isMain = req.body.isMain === 'true';
      const userId = req.user!.id;

      if (!req.file) {
        throw new AppError ('No Image Sent.', StatusCodes.BAD_REQUEST);
      }

      const ext = path.extname(req.file.originalname);
      const tempFilePath = path.join(os.tmpdir(), `upload-${uuidv4()}${ext}`);

      await fs.writeFile(tempFilePath, req.file.buffer);

      await imageQueue.add('process-image', {
        flatId: id as string,
        userId,
        tempFilePath,
        isMain
      });

      res.status(StatusCodes.ACCEPTED).json({
        status: 'success',
        message: 'Image received and being processed. Available soon.'
      });

    } catch (error) {
      next(error);
    }
  }

}