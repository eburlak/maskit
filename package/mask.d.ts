export declare enum EChartType {
    PLAIN = "plain",
    DYNAMIC = "dynamic"
}
export type TChar = {
    type: EChartType;
    value: string;
};
export declare const parseMask: (mask: string) => TChar[];
export declare const getFormatted: (value: string, mask: TChar[]) => string;
export declare const getMatchingStart: (value: string, mask: TChar[]) => string;
export declare const getIsFilled: (value: string, mask: TChar[]) => boolean;
export declare const format: (value: string, mask: string) => string;
export declare const isValid: (value: string, mask: string) => boolean;
