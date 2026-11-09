<script setup lang="ts">
import { computed } from 'vue'
import { site } from '@/config/site'
import { adminCopy } from '@/components/admin/adminCopy'
import AdminCombo from '@/components/admin/AdminCombo.vue'
import AdminSwitch from '@/components/admin/AdminSwitch.vue'
import type { ProductForm } from '@/composables/admin/useProductForm'
import type { CatalogKey } from '@/types'

// `form` y `suggestions` son reactivos del composable: se editan en su lugar.
const props = defineProps<{ form: ProductForm['form']; suggestions: ProductForm['suggestions'] }>()
const copy = adminCopy.editor
const f = props.form
const catalogs: CatalogKey[] = ['general', 'super-premium']

// La marca o categoría del producto puede no estar en las sugerencias (producto oculto, recién creada).
const withCurrent = (list: string[], current: string) => [...new Set([...list, current].filter(Boolean))]
const brands = computed(() => withCurrent(props.suggestions.brands, f.brand))
const categories = computed(() => withCurrent(props.suggestions.categories, f.category))

// El orden interno es un número; en el panel se elige con tres posiciones claras.
const FIRST = -1
const LAST = 100000
type Position = 'first' | 'normal' | 'last'
const positions: Position[] = ['first', 'normal', 'last']
const position = computed<Position>(() => (f.sortIndex < 0 ? 'first' : f.sortIndex >= LAST ? 'last' : 'normal'))
// "Normal" devuelve al producto el lugar que tenía al abrir el editor.
const normalIndex = position.value === 'normal' ? f.sortIndex : 0

function setPosition(key: Position) {
  f.sortIndex = key === 'first' ? FIRST : key === 'last' ? LAST : normalIndex
}

function toggleCatalog(key: CatalogKey) {
  f.catalogs = f.catalogs.includes(key) ? f.catalogs.filter((c) => c !== key) : [...f.catalogs, key]
}
</script>

<template>
  <section class="basics" aria-labelledby="ed-basic">
    <h3 id="ed-basic" class="basics__title">{{ copy.sectionBasic }}</h3>

    <div class="basics__field basics__field--full">
      <label for="ed-name">{{ copy.name }} *</label>
      <input id="ed-name" v-model="f.name" type="text" required autocomplete="off" />
    </div>

    <div class="basics__field">
      <label for="ed-brand">{{ copy.brand }}</label>
      <AdminCombo
        id="ed-brand"
        v-model="f.brand"
        :options="brands"
        :placeholder="copy.brandPlaceholder"
        :hint="copy.brandHint"
        :clear-label="copy.brandClear"
        :add-label="copy.brandAdd"
      />
    </div>
    <div class="basics__field">
      <label for="ed-manufacturer">{{ copy.manufacturer }}</label>
      <input id="ed-manufacturer" v-model="f.manufacturer" type="text" autocomplete="off" />
    </div>

    <div class="basics__field basics__field--full">
      <label for="ed-category">{{ copy.category }}</label>
      <AdminCombo
        id="ed-category"
        v-model="f.category"
        :options="categories"
        :placeholder="copy.categoryPlaceholder"
        :hint="copy.categoryHint"
        :clear-label="copy.categoryClear"
        :add-label="copy.categoryAdd"
      />
    </div>

    <div class="basics__field">
      <label for="ed-species">{{ copy.species }}</label>
      <select id="ed-species" v-model="f.species">
        <option v-for="(label, value) in site.labels.species" :key="value" :value="value">{{ label }}</option>
      </select>
    </div>
    <div class="basics__field">
      <label for="ed-type">{{ copy.type }}</label>
      <select id="ed-type" v-model="f.type">
        <option v-for="(label, value) in site.labels.types" :key="value" :value="value">{{ label }}</option>
      </select>
    </div>

    <fieldset class="basics__field basics__catalogs">
      <legend>{{ copy.catalogs }}</legend>
      <button
        v-for="key in catalogs"
        :key="key"
        type="button"
        class="basics__chip"
        :class="{ 'is-on': f.catalogs.includes(key) }"
        :aria-pressed="f.catalogs.includes(key)"
        @click="toggleCatalog(key)"
      >
        <i :class="f.catalogs.includes(key) ? 'fa-solid fa-check' : 'fa-solid fa-plus'" aria-hidden="true"></i>
        {{ copy.catalogLabels[key] }}
      </button>
    </fieldset>
    <fieldset class="basics__field basics__catalogs">
      <legend>{{ copy.position }}</legend>
      <button
        v-for="key in positions"
        :key="key"
        type="button"
        class="basics__chip"
        :class="{ 'is-on': position === key }"
        :aria-pressed="position === key"
        @click="setPosition(key)"
      >
        {{ copy.positionLabels[key] }}
      </button>
      <small class="basics__hint">{{ copy.positionHints[position] }}</small>
    </fieldset>

    <div class="basics__field basics__field--full basics__switches">
      <h3 class="basics__title">{{ copy.sectionVisibility }}</h3>
      <AdminSwitch v-model="f.isPublished" :label="copy.isPublished" show-label />
      <AdminSwitch v-model="f.isFeatured" :label="copy.isFeatured" show-label />
      <small class="basics__hint">{{ copy.isFeaturedHint }}</small>
    </div>
  </section>
</template>

<style scoped lang="scss">
.basics {
  @include flex(row, flex-start, flex-start, 0.9rem 0.75rem);
  flex-wrap: wrap;

  &__title {
    flex: 1 1 100%;
    @include display(1.35rem, $ink);
  }

  &__field {
    flex: 1 1 100%;
    min-width: 0;
    border: none;

    @include from('sm') {
      flex: 1 1 calc(50% - 0.4rem);
    }

    &--full {
      flex-basis: 100% !important;
    }

    legend {
      font-size: 0.82rem;
      font-weight: 500;
      color: $ink-soft;
      margin-bottom: 0.35rem;
    }
  }

  &__catalogs {
    @include flex(row, center, flex-start, 0.4rem);
    flex-wrap: wrap;
  }

  &__chip {
    @include flex(row, center, center, 0.4rem);
    min-height: 44px;
    padding: 0.4rem 0.9rem;
    border-radius: $radius-pill;
    border: 1.5px solid $line;
    background: $surface;
    font-size: 0.85rem;
    font-weight: 600;

    &.is-on {
      background: $night;
      border-color: $night;
      color: $accent;
    }
  }

  &__hint {
    display: block;
    flex: 1 1 100%;
    margin-top: 0.3rem;
    font-size: 0.74rem;
    color: $ink-muted;
  }

  &__switches {
    @include flex(column, flex-start, flex-start, 0.2rem);
    padding-top: 0.6rem;
    border-top: 1px solid $line;

    .basics__title {
      margin-bottom: 0.3rem;
    }
  }
}
</style>
