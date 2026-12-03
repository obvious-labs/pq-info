/// <reference types="astro/client" />

declare namespace App {
  interface Locals {
    /** when the page's content last changed, set by the Guide layout */
    updated?: { iso: string; text: string } | null;
  }
}
