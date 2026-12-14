<script setup lang="ts">
import { site } from '@/config/site'

const copy = site.legal
const company = site.company
</script>

<template>
  <article class="legal">
    <header class="legal__head">
      <p class="legal__eyebrow">{{ copy.eyebrow }}</p>
      <h1 class="legal__title">{{ copy.title }}</h1>
      <p class="legal__lead">{{ copy.lead }}</p>
    </header>

    <section id="empresa" class="legal__block">
      <h2 class="legal__subtitle">{{ copy.companyTitle }}</h2>
      <dl class="legal__data">
        <div class="legal__row">
          <dt>{{ copy.rows.brand }}</dt>
          <dd>{{ site.name }}</dd>
        </div>
        <div class="legal__row">
          <dt>{{ copy.rows.legalName }}</dt>
          <dd>{{ company.legalName }}</dd>
        </div>
        <div class="legal__row">
          <dt>{{ copy.rows.ruc }}</dt>
          <dd>{{ company.ruc }}</dd>
        </div>
        <div class="legal__row">
          <dt>{{ copy.rows.address }}</dt>
          <dd>{{ company.address }}</dd>
        </div>
        <div class="legal__row">
          <dt>{{ copy.rows.phone }}</dt>
          <dd><a :href="company.phoneHref">{{ company.phone }}</a></dd>
        </div>
        <div class="legal__row">
          <dt>{{ copy.rows.web }}</dt>
          <dd><a :href="company.web">{{ company.web }}</a></dd>
        </div>
      </dl>
    </section>

    <section id="privacidad" class="legal__block">
      <h2 class="legal__subtitle">{{ copy.privacyTitle }}</h2>
      <p class="legal__updated">{{ copy.updated }}</p>
      <div v-for="item in copy.privacy" :key="item.title" class="legal__item">
        <h3>{{ item.title }}</h3>
        <p>{{ item.text }}</p>
      </div>
    </section>
  </article>
</template>

<style scoped lang="scss">
.legal {
  @include container(860px);
  @include flex(column, stretch, flex-start, $space-xl);
  padding-block: calc(#{$space-section} + 2rem) $space-section;
  color: $ink-soft;

  &__head {
    @include flex(column, flex-start, flex-start, 0.8rem);
  }

  &__eyebrow {
    @include eyebrow;
  }

  &__title {
    @include display($display-md, $ink);
  }

  &__lead {
    font-size: $text-lg;
    max-width: 52ch;
  }

  &__block {
    @include flex(column, stretch, flex-start, 1.2rem);
    scroll-margin-top: 6rem;
  }

  &__subtitle {
    @include display($display-sm, $accent-deep);
  }

  &__data {
    border-top: 1px solid $line;
  }

  &__row {
    @include flex(column, flex-start, flex-start, 0.2rem);
    padding-block: 0.9rem;
    border-bottom: 1px solid $line;

    @include from('md') {
      flex-direction: row;
      gap: 2rem;
    }

    dt {
      @include eyebrow;
      color: $ink-muted;
      flex: 0 0 160px;
      padding-top: 0.2rem;
    }

    dd {
      color: $ink;
      font-weight: 500;
    }

    a {
      text-decoration: underline;
      text-underline-offset: 3px;
      @include focus-ring($accent-deep);
    }
  }

  &__updated {
    font-size: $text-sm;
    color: $ink-muted;
  }

  &__item {
    @include flex(column, flex-start, flex-start, 0.4rem);

    h3 {
      font-size: $text-lg;
      font-weight: 700;
      color: $ink;
    }

    p {
      max-width: 68ch;
    }
  }
}
</style>
