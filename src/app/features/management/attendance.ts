import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataService } from '../../core/data.service';

@Component({
  standalone: true,
  imports: [CommonModule],
  template: `<section><div class="title"><div><span>DAILY RECORDS</span><h1>Attendance</h1><p>A clear view of your team’s attendance this month.</p></div></div>
    <div class="cards"><article><small>Present today</small><strong>{{present}}</strong><em>On track</em></article><article><small>Absent today</small><strong>{{absent}}</strong></article><article><small>Late arrival</small><strong>{{late}}</strong></article><article><small>Work from home</small><strong>{{wfh}}</strong></article></div>
    <section class="panel attendance-panel"><div class="head"><div><h2>Monthly attendance</h2><small>December 2026</small></div><div class="attendance-legend"><span><i class="present-dot"></i>Present</span><span><i class="holiday-dot"></i>Holiday</span></div></div>
      <div class="calendar-weekdays"><b *ngFor="let d of weekdays">{{d}}</b></div><div class="attendance-calendar"><span class="calendar-blank" *ngFor="let blank of calendarBlanks"></span><div class="calendar-day" *ngFor="let d of days" [class.today]="d===3" [class.holiday]="d===11||d===24"><span>{{d}}</span><small *ngIf="d===3">Present</small><small *ngIf="d===11||d===24">Holiday</small></div></div>
    </section></section>`
})
export class AttendanceComponent {
  constructor(public data: DataService) {}
  weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  calendarBlanks = Array.from({ length: 1 }, (_, i) => i);
  days = Array.from({ length: 31 }, (_, i) => i + 1);
  get present() { return this.data.value.attendance.filter(a => a.status === 'Present' || a.status === 'Work From Home').length; }
  get absent() { return this.data.value.attendance.filter(a => a.status === 'Absent').length; }
  get late() { return this.data.value.attendance.filter(a => a.status === 'Late Arrival').length; }
  get wfh() { return this.data.value.attendance.filter(a => a.status === 'Work From Home').length; }
}
