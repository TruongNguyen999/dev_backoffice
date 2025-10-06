import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'be-sumary-rating-site',
  templateUrl: './sumary-rating-site.component.html',
  styleUrls: ['./sumary-rating-site.component.scss']
})
export class SumaryRatingSiteComponent implements OnInit {

  @Input() name: string;
  @Input() address: string;
  @Input() averageRating = 0;
  @Input() totalRating: string;
  @Input() logoUrl: string;
  @Input() id: string;

  constructor(
    private router: Router
  ) { }

  ngOnInit() {
  }

  onDetail() {
    this.router.navigate(['rating', 'report'], {
      queryParams: {
        sites: [this.id],
        'auto-search': true,
        from: null,
        to: null
      }
    });
  }

}
