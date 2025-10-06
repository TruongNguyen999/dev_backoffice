import { Component, HostBinding, Input, OnInit } from '@angular/core';
import { DomSanitizer, SafeStyle } from '@angular/platform-browser';

const placeholder = '/assets/img/portrait_placeholder.png';

@Component({
  selector: 'be-profile-image',
  templateUrl: './profile-image.component.html',
  styleUrls: ['./profile-image.component.scss']
})
export class ProfileImageComponent implements OnInit {

  @HostBinding('style.width')
  width = '5em';

  @HostBinding('style.height')
  height = '5em';

  @HostBinding('style.backgroundImage')
  image: SafeStyle = this.sanitizer
    .bypassSecurityTrustStyle(`url("${placeholder}")`);

  @Input() set size(value) {
    value = value || '5rem';
    this.width = value;
    this.height = value;
  };

  @Input() set url(value: string) {
    const background = `url(${value || placeholder})`;
    this.image = this.sanitizer.bypassSecurityTrustStyle(background);
  }

  constructor(
    private sanitizer: DomSanitizer,
  ) { }

  ngOnInit() {
  }

}
