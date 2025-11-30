export type Schedule = ScheduleGroup[];

export interface ScheduleGroup {
    name: string;
    items: ScheduleItem[];
}

export interface ScheduleItem {
    startTime: string;
    endTime: string;
    title: string;
    speakers?: string[];
}