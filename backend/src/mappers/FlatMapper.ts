import { FlatListResponseDTO, FlatDetailResponseDTO } from "../services/interfaces/IFlatService";
import { DEFAULT_IMAGE_METADATA } from "../config/constants";
import { ImageMetadata } from "../types/image";
import { FlatListItem, FlatDetailItem } from "../repositories/interfaces/IFlatRepository";
import { Flat, FlatImage } from "@prisma/client";

type MappedImageDTO = {
  id: string;
  isMain: boolean;
  url: string;
  metadata: ImageMetadata;
};

export class FlatMapper {

    private static baseUrl = process.env.API_URL || 'http://localhost:3000';

    static toListDTO(flat: FlatListItem): FlatListResponseDTO {
        let displayImage = flat.mainImage;
        let displayMetadata = DEFAULT_IMAGE_METADATA;

        if (flat.images && flat.images.length > 0 ) {
            const imgData = flat.images[0];
            displayImage = imgData.url;
            displayMetadata = imgData.metaData as unknown as ImageMetadata;
        } else if (flat.mainImage) {
            displayImage = flat.mainImage;
            displayMetadata = null as any;
        } else {
            displayImage = DEFAULT_IMAGE_METADATA.variants.thumb.path;
        }

        const { images, ...flatData } = flat;

        return {
            ...flatData,
            mainImage: this.generateUrl(displayImage, 'thumb'),
            mainImageMetadata: displayMetadata
        }
    }

    static toDetailDTO (flat: FlatDetailItem): FlatDetailResponseDTO {
        const rawImages = flat.images || [];
        let imagesWithURLs: MappedImageDTO[] = [];
        let mainImageMetadata = DEFAULT_IMAGE_METADATA;
        let mainImageUrl = this.generateUrl(DEFAULT_IMAGE_METADATA.variants.large.path, 'raw');

        if (rawImages.length > 0) {
            imagesWithURLs = rawImages.map((img) => {
                const meta = img.metaData as unknown as ImageMetadata;
                if (img.isMain) {
                    mainImageMetadata = meta;
                    mainImageUrl = this.generateUrl(img.url, 'thumb');
                }
                return {
                    id: img.id,
                    isMain: img.isMain,
                    url: this.generateUrl(img.url, 'lg') as string,
                    metadata: meta
                };
            });

            if (!flat.mainImage && imagesWithURLs.length > 0) {
                mainImageUrl = imagesWithURLs[0].url;
                mainImageMetadata = imagesWithURLs[0].metadata;
            }

        } else {
            imagesWithURLs = [{
                id: 'default-placeholder',
                isMain: true,
                url: this.generateUrl(DEFAULT_IMAGE_METADATA.variants.large.path, 'raw') as string,
                metadata: DEFAULT_IMAGE_METADATA
            }];
        }

        const { images, owner, ...flatData } = flat;

        return {
            ...flatData,
            mainImage: mainImageUrl,
            mainImageMetadata: mainImageMetadata,
            images: imagesWithURLs
        };

    }

    private static generateUrl(basename: string | null, type: 'thumb' | 'md' | 'lg' | 'raw'): string | null {
        if (!basename) return null;
        if (basename.startsWith('http')) return basename;
        if (basename.startsWith('/resources/flat-img')) {
            const publicPath = basename.replace('/resources/flat-img', '/images');
            return `${this.baseUrl}${publicPath}`;
        }
        if (basename.startsWith('/images')) {
        return `${this.baseUrl}${basename}`;
    }
        const suffix = type === 'raw' ? '' : `-${type}`;
        return `${this.baseUrl}/images/${basename}${suffix}.webp`;
    }

}