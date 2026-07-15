export function tagsToArray(text: string): string[] {
  return text
    .split(",")
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0);
}

export function arrayToTagsText(tags: string[] | null | undefined): string {
  return tags && tags.length > 0 ? tags.join(", ") : "";
}
