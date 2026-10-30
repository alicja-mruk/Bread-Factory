export type WaterTemperatureInput = {
  targetC: number;
  flourC: number;
  roomC: number;
  frictionC: number;
  prefermentC?: number | null;
};

export type WaterStatus = 'ok' | 'ice' | 'hot';

export type WaterTemperature = { celsius: number; status: WaterStatus };

export const ICE_BELOW_C = 2;
export const TOO_HOT_ABOVE_C = 40;

export const waterTemperature = ({
  targetC,
  flourC,
  roomC,
  frictionC,
  prefermentC,
}: WaterTemperatureInput): WaterTemperature => {
  const hasPreferment = prefermentC !== null && prefermentC !== undefined;
  const factor = hasPreferment ? 4 : 3;
  const others = flourC + roomC + frictionC + (hasPreferment ? prefermentC : 0);
  const celsius = Math.round((factor * targetC - others) * 10) / 10;
  const status: WaterStatus =
    celsius < ICE_BELOW_C ? 'ice' : celsius > TOO_HOT_ABOVE_C ? 'hot' : 'ok';

  return { celsius, status };
};
