import { DEFAULT_CLASSROOM, ROOMS } from './data';
import { byId } from './dom';

const ITEM_WIDTH = 75;

export class ClassroomSelector {
  onChange: (() => void) | null = null;
  selectedClassroom: string = DEFAULT_CLASSROOM;
  private roomTrack: HTMLElement | null = null;
  private isDragging = false;
  private startX = 0;
  private scrollStart = 0;
  private wheelSnapTimer: number | undefined;

  init(): void {
    this.roomTrack = byId<HTMLElement>('roomTrack');
    const track = this.roomTrack;
    const defaultIdx = ROOMS.indexOf(this.selectedClassroom);
    track.scrollLeft = defaultIdx * ITEM_WIDTH;
    this.updateRoomItems();

    track.addEventListener('scroll', () => this.updateRoomItems());
    track.querySelectorAll<HTMLElement>('.room-item').forEach((item, idx) => {
      item.addEventListener('click', () => {
        track.scrollTo({ left: idx * ITEM_WIDTH, behavior: 'smooth' });
      });
    });

    track.addEventListener('mousedown', (e: MouseEvent) => {
      this.isDragging = true;
      this.startX = e.clientX;
      this.scrollStart = track.scrollLeft;
    });
    window.addEventListener('mousemove', (e: MouseEvent) => {
      if (!this.isDragging) return;
      track.scrollLeft = this.scrollStart - (e.clientX - this.startX);
    });
    window.addEventListener('mouseup', () => {
      if (this.isDragging) {
        this.isDragging = false;
        this.snapRoomWheel();
      }
    });

    track.addEventListener('wheel', (e: WheelEvent) => {
      e.preventDefault();
      track.scrollLeft += e.deltaY || e.deltaX;
      window.clearTimeout(this.wheelSnapTimer);
      this.wheelSnapTimer = window.setTimeout(() => this.snapRoomWheel(), 100);
    }, { passive: false });

    track.addEventListener('keydown', (e: KeyboardEvent) => {
      let nearestIdx = Math.round(track.scrollLeft / ITEM_WIDTH);
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        nearestIdx = Math.max(0, nearestIdx - 1);
        track.scrollTo({ left: nearestIdx * ITEM_WIDTH, behavior: 'smooth' });
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        nearestIdx = Math.min(ROOMS.length - 1, nearestIdx + 1);
        track.scrollTo({ left: nearestIdx * ITEM_WIDTH, behavior: 'smooth' });
      }
    });
  }

  private snapRoomWheel(): void {
    if (!this.roomTrack) return;
    const nearestIdx = Math.round(this.roomTrack.scrollLeft / ITEM_WIDTH);
    this.roomTrack.scrollTo({ left: nearestIdx * ITEM_WIDTH, behavior: 'smooth' });
  }

  private updateRoomItems(): void {
    const track = this.roomTrack;
    if (!track) return;
    const center = track.scrollLeft + track.clientWidth / 2;
    let closestIdx = 0;
    let minDist = Infinity;

    track.querySelectorAll<HTMLElement>('.room-item').forEach((item, idx) => {
      const itemCenter = item.offsetLeft + item.offsetWidth / 2;
      const dist = Math.abs(center - itemCenter);
      if (dist < minDist) {
        minDist = dist;
        closestIdx = idx;
      }
      const normDist = dist / ITEM_WIDTH;
      let scale = 1.1;
      let opacity = 1.0;
      if (normDist <= 1) {
        scale = 1.1 - normDist * 0.25;
        opacity = 1.0 - normDist * 0.45;
      } else if (normDist <= 2) {
        scale = 0.85 - (normDist - 1) * 0.15;
        opacity = 0.55 - (normDist - 1) * 0.55;
      } else {
        scale = 0.7;
        opacity = 0;
      }
      item.style.transform = `scale(${Math.max(0.65, scale)})`;
      item.style.opacity = String(Math.max(0, opacity));
      item.classList.toggle('selected', normDist < 0.4);
    });

    const closest = ROOMS[closestIdx];
    if (closest && this.selectedClassroom !== closest) {
      this.selectedClassroom = closest;
      this.onChange?.();
    }
  }
}
