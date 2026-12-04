import setCodesData from "../asset/set-codes.json" with { type: "json" };

const SET_CODES: string[] = setCodesData as string[];

export const setCodes = new Set(SET_CODES);

export const isValidSetCode = (code: string): boolean => setCodes.has(code.toLowerCase());

export default setCodes;