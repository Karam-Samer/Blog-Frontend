import { Component, ElementRef, inject, input, output, signal, viewChild } from '@angular/core';
import { BlogService } from '../services/blog.service';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormErrors } from '../interfaces/form-errors';
import Swal from 'sweetalert2';
import { IPost } from '../interfaces/post.interface';
import { FormDataModel } from '../interfaces/form-data-model';

type FieldName = 'title' | 'author_name' | 'body';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-form',
  styleUrl: './form.component.scss',
  templateUrl: './form.component.html',
})
export class FormComponent {
  blogService = inject(BlogService);
  type = input.required<string>();
  post = input<IPost>({
    id: 0,
    title: '',
    author_name: '',
    body: '',
    created_at: '',
    updated_at: '',
    deleted_at: null,
    total: 0,
  });
  title = signal<string>('');
  errors = signal<FormErrors>({});
  closeBtn = viewChild<ElementRef>('closeModal');
  postData = output<IPost>();
  data = signal<FormDataModel>({
    title: '',
    author_name: '',
    body: '',
  });

  form = new FormGroup({
    title: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(3),
        Validators.pattern(/^[a-zA-Z0-9\s]+$/),
      ],
    }),
    author_name: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(4),
        Validators.pattern(/^[a-zA-Z\s]+$/),
      ],
    }),
    body: new FormControl('', {
      nonNullable: true,
      validators: Validators.required,
    }),
  });

  private messages: { [key in FieldName]: { [rule: string]: string } } = {
    title: {
      required: 'Title is required',
      minlength: 'Title must be at least 3 characters',
      pattern: 'Letters and numbers only',
    },
    author_name: {
      required: 'Author name is required',
      minlength: 'Author name must be at least 4 characters',
      pattern: 'Letters only',
    },
    body: {
      required: 'Body is required',
    },
  };

  getError(field: FieldName): string {
    const control = this.form.controls[field];
    if (!control.touched || !control.errors) return '';

    const rules = this.messages[field];

    if (control.hasError('required')) return rules['required'];
    if (control.hasError('minlength')) return rules['minlength'];
    return rules['pattern'];
  }

  ngOnChanges() {
    if (this.type() !== 'add' && this.type() !== 'edit') {
      Swal.fire({
        icon: 'error',
        title: 'Invalid type',
        text: 'An error occurred while loading the form. Please try again later.',
        background: '#2A201B',
        color: '#E8D5B5',
        confirmButtonColor: '#D4A76A',
      });
    } else if (this.type() === 'edit') {
      this.form.patchValue(this.post());
    } else {
      this.form.reset();
    }
    this.title.set(this.type() === 'add' ? 'Add Post' : 'Edit Post');
  }

  onModalHide() {
    (document.activeElement as HTMLElement)?.blur();
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.errors.set({});
    this.data.set(this.form.getRawValue());
    const request =
      this.type() === 'edit'
        ? this.blogService.updatePost(this.post().id, this.data())
        : this.blogService.addPost(this.data());

    request.subscribe({
      next: (response: any) => {
        this.form.reset();
        Swal.mixin({
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
          returnFocus: false,
          background: '#2A201B',
          color: '#E8D5B5',
          confirmButtonColor: '#D4A76A',
          didOpen: (toast) => {
            toast.onmouseenter = Swal.stopTimer;
            toast.onmouseleave = Swal.resumeTimer;
          },
        }).fire({
          icon: 'success',
          title: response.message || 'Post Updated Successfully',
        });
        this.closeBtn()?.nativeElement?.click();
        this.postData.emit(response);
      },
      error: (error: any) => {
        this.errors.set(error.error.errors);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.error.message || 'An error occurred',
          background: '#2A201B',
          color: '#E8D5B5',
          confirmButtonColor: '#D4A76A',
        });
      },
    });
  }
}
