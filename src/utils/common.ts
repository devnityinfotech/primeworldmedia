const PUBLIC_LIST_DESCRIPTION_LIMIT = 280;
const CLOUDINARY_UPLOAD_SEGMENT = "/upload/";
const CLOUDINARY_AUTO_TRANSFORM = "f_auto,q_auto";

type PublicContentItem = {
  description?: string | null;
  image?: string | null;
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

export const toPublicItemPayload = <
  T extends PublicContentItem & { linkedArticles?: unknown[] | null },
>(
  item: T | null | undefined,
) => {
  if (!item) {
    return item;
  }

  const normalizedLinkedArticles = Array.isArray(item.linkedArticles)
    ? item.linkedArticles
        .filter(Boolean)
        .map((linked) =>
          linked && typeof linked === "object" && "image" in linked
            ? {
                ...linked,
                image: optimizeCloudinaryImageUrl(
                  (linked as PublicContentItem).image,
                ),
              }
            : linked,
        )
    : item.linkedArticles;

  return {
    ...item,
    image: optimizeCloudinaryImageUrl(item.image),
    ...(item.linkedArticles !== undefined
      ? { linkedArticles: normalizedLinkedArticles }
      : {}),
  };
};

export const truncateText = (value: unknown, maxLength: number) => {
  if (typeof value !== "string") return value;

  const trimmed = value.trim();
  return trimmed.length > maxLength ? trimmed.slice(0, maxLength) : trimmed;
};

export const normalizeMetaKeywords = (value: unknown) => {
  if (Array.isArray(value)) return value;
  if (typeof value !== "string") return [];

  return value
    .split(",")
    .map((keyword) => keyword.trim())
    .filter(Boolean);
};
