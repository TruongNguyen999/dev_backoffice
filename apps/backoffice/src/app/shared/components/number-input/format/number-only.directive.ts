import { Directive, ElementRef, HostListener, Input } from '@angular/core';
import { NgModel } from '@angular/forms';

@Directive({
    selector: '[appNumberOnly]',
    providers: [NgModel]
})
export class NumberOnlyDirective {
    @Input() min: number = 1;
    @Input() max?: number;

    constructor(
        private el: ElementRef,
        private ngModel: NgModel
    ) { }

    private formatValue(value: number): string {
        return value.toString();
    }

    private parseValue(value: string): number {
        return Number(value);
    }

    @HostListener('keydown', ['$event'])
    onKeyDown(event: KeyboardEvent) {
        const input = event.target as HTMLInputElement;
        const invalidKeys = ['-', '+', 'e', 'E'];

        if (invalidKeys.includes(event.key)) {
            event.preventDefault();
            return;
        }

        // Allow control keys
        if (event.ctrlKey || event.metaKey ||
            ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(event.key)) {
            return;
        }

        // Only allow numbers
        if (!/^\d$/.test(event.key)) {
            event.preventDefault();
            return;
        }
    }

    @HostListener('input', ['$event'])
    onInput(event: any) {
        const input = event.target as HTMLInputElement;
        let numValue = Number(input.value);

        if (input.value === '') {
            return;
        }

        if (isNaN(numValue)) {
            numValue = this.min;
        }

        if (numValue < this.min) {
            numValue = this.min;
        }
        if (this.max !== undefined && numValue > this.max) {
            numValue = this.max;
        }

        input.value = numValue.toString();
        this.ngModel.update.emit(numValue);
    }

    @HostListener('blur', ['$event'])
    onBlur(event: any) {
        const value = Number(event.target.value);
        if (isNaN(value) || value < this.min || event.target.value === '') {
            event.target.value = this.min.toString();
            this.ngModel.update.emit(this.min);
        }
    }
}