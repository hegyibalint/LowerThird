export type Schedule = ScheduleGroup[];

export interface ScheduleGroup {
    name: string;
    items: ScheduleItem[];
}

export interface ScheduleItem {
    time: string;
    title: string;
    speakers?: string[];
}