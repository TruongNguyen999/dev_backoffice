import { Component, OnInit } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { StorageService } from '@bo/core/services';
import { AppContext } from '@bo/core/services/app-context.service';
import { UserService } from '@bo/core/services/data';
import { ToastService } from '@bo/shared/services/toast.service';
import { AuthService } from '../../services/auth.service';
import { AuthServiceApi } from '@bo/auth/services/auth.api.service';

@Component({
  selector: 'be-splash',
  templateUrl: './splash.component.html',
  styleUrls: ['./splash.component.scss'],
  providers: [],
})
export class SplashComponent implements OnInit {
  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private authServiceApi: AuthServiceApi,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private toast: ToastService,
    private appContext: AppContext,
    private userService: UserService,
    private storage: StorageService,
  ) { }

  ngOnInit() {
  }
}
