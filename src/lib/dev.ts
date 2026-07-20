// 개발 전용 기능 게이트. 프로덕션 빌드(next build/start)에선 NODE_ENV가
// "production"이라 항상 false — dev UI가 노출되지 않는다.
export const IS_DEV = process.env.NODE_ENV === "development";
