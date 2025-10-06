import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'be-online-booking',
  templateUrl: './online-booking.component.html',
  styleUrls: ['./online-booking.component.scss']
})
export class OnlineBookingComponent implements OnInit, OnDestroy {
  rootUrl = location.protocol + '//' + location.host;

  widgetScript: any;
  widgetElement: any;

  constructor(
    private activatedRoute: ActivatedRoute,
  ) { }

  ngOnInit() {
    this.activatedRoute.queryParams
      .subscribe(({ id, lang, flow }) => {
        this.widgetScript = document.createElement('script');
        this.widgetScript.src = `${this.rootUrl}/booking-widget.js`;
        this.widgetScript.onload = () => {
          this.widgetElement = document.createElement('div');
          this.widgetElement.innerHTML = `
          <be-online-booking id="${id}" lang="${lang}" flow="${flow}" fullscreen="${true}" ></be-online-booking>
          <script src="${this.rootUrl}/booking-widget-es5.js" nomodule defer></script>
        `;
          document.body.appendChild(this.widgetElement);
        };

        document.body.appendChild(this.widgetScript);
      })
  }

  ngOnDestroy(): void {
    if (this.widgetElement && this.widgetScript) {
      document.body.removeChild(this.widgetScript);
      document.body.removeChild(this.widgetElement);
    }
  }

}
