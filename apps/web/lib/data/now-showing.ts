import { getExhibitionScheduleStatus } from "@bandumanamperi/types";
import type { Exhibition } from "@/lib/actions/exhibitions";

export function getNowShowing(exhibitions: Exhibition[]) {
    const current = exhibitions.find((e) => e.endDate && getExhibitionScheduleStatus(e) === "ongoing");
    return current?.endDate ? { name: current.name, endDate: current.endDate } : undefined;
}
