import { Component, Input, OnInit } from '@angular/core';
import { CrmService } from '@bo/core/services/data';
import { AppointmentVM } from '@bo/customers/models/appointment-vm';
import { CustomerVM } from '@bo/customers/models/customer-vm';
import { compareAsc, startOfDay, startOfToday } from 'date-fns';
import { addWeeks, endOfDay } from 'date-fns/fp';
import { flow, groupBy } from 'lodash-es';
import { finalize } from 'rxjs/operators';

interface AppointmentGroup {
  date: Date;
  appointments: AppointmentVM[];
}

@Component({
  selector: 'be-crm-upcoming-appointments',
  templateUrl: './crm-upcoming-appointments.component.html',
  styleUrls: ['./crm-upcoming-appointments.component.scss']
})
export class CrmUpcomingAppointmentsComponent implements OnInit {

  @Input()
  get customer(): CustomerVM {
    return this._customer;
  }
  set customer(value: CustomerVM) {
    this._customer = value;
  }
  private _customer: CustomerVM;

  isLoading = false;

  appointments = [];
  groupedAppointments = [];

  constructor(
    private crmService: CrmService
  ) { }

  ngOnInit() {
    this.getUpcomingAppointments();
  }

  getUpcomingAppointments() {
    const fromDate = startOfToday().getTime();
    const toDate = flow(addWeeks(2), endOfDay)(fromDate).getTime();

    this.isLoading = true;
    this.crmService.getBookings({
      from: fromDate,
      to: toDate,
      customer_id: this.customer.id,
    }).pipe(
      finalize(() => this.isLoading = false)
    ).subscribe(reports => {
      const appointments = reports.rows.map(AppointmentVM.fromApiModel);
      appointments.sort((a, b) => compareAsc(a.date, b.date));
      this.appointments = appointments;
      this.groupedAppointments = groupByDay(appointments);
    })
  }

}

function groupByDay(appointments: AppointmentVM[]): AppointmentGroup[] {
  const grouped = groupBy(
    appointments,
    appointment => startOfDay(appointment.date).toISOString(),
  );

  return Object.entries(grouped).map(([dateString, _appointments]) => ({
    date: new Date(dateString),
    appointments: _appointments || [],
  }));
}
