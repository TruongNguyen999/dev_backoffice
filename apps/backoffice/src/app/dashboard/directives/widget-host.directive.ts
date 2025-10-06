import { ComponentFactoryResolver, Directive, Input, OnInit, Type, ViewContainerRef } from '@angular/core';
import { ReportName } from '@bo/dashboard/constants/report-name';

@Directive({
  selector: '[beWidgetHost]'
})
export class WidgetHostDirective implements OnInit {

  @Input() widget: { name: ReportName, component: Type<any>, context: Type<any> };
  @Input() formGroup: any;

  constructor(
    private viewContainerRef: ViewContainerRef,
    private componentResolver: ComponentFactoryResolver
  ) {
  }

  ngOnInit(): void {
    const { component, name, context } = this.widget;

    const factory = this.componentResolver.resolveComponentFactory(component);

    const componentRef = this.viewContainerRef.createComponent(factory);

    const { instance } = componentRef;
    instance.formGroup = this.formGroup.get(name);
    instance.context = context;

  }

}
