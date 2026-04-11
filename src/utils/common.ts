import type { Request } from "express";

const PUBLIC_LIST_DESCRIPTION_LIMIT = 280;
const CLOUDINARY_UPLOAD_SEGMENT = "/upload/";
const CLOUDINARY_AUTO_TRANSFORM = "f_auto,q_auto";
const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

type PublicContentItem = {
  description?: string | null;
  image?: string | null;
};

export type PaginationParams = {
  page: number;
  limit: number;
  skip: number;
};

export type PaginationMeta = {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

const getSingleQueryValue = (value: unknown) =>
  Array.isArray(value) ? value[0] : value;

const parsePositiveInteger = (
  value: unknown,
  fallback: number,
  options?: { min?: number; max?: number },
) => {
  const normalizedValue = getSingleQueryValue(value);
  const parsedValue = Number.parseInt(String(normalizedValue ?? ""), 10);

  if (!Number.isFinite(parsedValue)) {
    return fallback;
  }

  const min = options?.min ?? Number.MIN_SAFE_INTEGER;
  const max = options?.max ?? Number.MAX_SAFE_INTEGER;

  return Math.min(Math.max(parsedValue, min), max);
};

export const getPaginationParams = (
  query: Request["query"],
): PaginationParams => {
  const page = parsePositiveInteger(query.page, DEFAULT_PAGE, { min: 1 });
  const limit = parsePositiveInteger(query.limit, DEFAULT_LIMIT, {
    min: 1,
    max: MAX_LIMIT,
  });

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
};

export const getPaginationMeta = (
  params: Pick<PaginationParams, "page" | "limit">,
  totalItems: number,
): PaginationMeta => {
  const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / params.limit);

  return {
    page: params.page,
    limit: params.limit,
    totalItems,
    totalPages,
    hasNextPage: params.page < totalPages,
    hasPreviousPage: params.page > 1 && totalPages > 0,
  };
};

export const optimizeCloudinaryImageUrl = (url?: string | null) => {
  if (typeof url !== "string" || !url.includes(CLOUDINARY_UPLOAD_SEGMENT)) {
    return url;
  }

  const optimizedSegment = `${CLOUDINARY_UPLOAD_SEGMENT}${CLOUDINARY_AUTO_TRANSFORM}/`;

  if (url.includes(optimizedSegment)) {
    return url;
  }

  return url.replace(CLOUDINARY_UPLOAD_SEGMENT, optimizedSegment);
};

export const toPublicListPayload = <T extends PublicContentItem>(items: T[]) =>
  items.map((item) => ({
    ...item,
    image: optimizeCloudinaryImageUrl(item.image),
    description:
      typeof item.description === "string" &&
      item.description.length > PUBLIC_LIST_DESCRIPTION_LIMIT
        ? `${item.description.slice(0, PUBLIC_LIST_DESCRIPTION_LIMIT).trimEnd()}...`
        : item.description,
  }));

export const toPublicItemPayload = <T extends PublicContentItem>(
  item: T | null | undefined,
) => {
  if (!item) {
    return item;
  }

  return {
    ...item,
    image: optimizeCloudinaryImageUrl(item.image),
  };
};
