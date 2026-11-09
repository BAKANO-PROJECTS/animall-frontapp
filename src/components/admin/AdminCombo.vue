<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'

// Selector con buscador: filtra mientras se escribe y, si el texto no existe, ofrece agregarlo arriba.
const props = defineProps<{
  id: string
  modelValue: string
  options: string[]
  placeholder: string
  hint: string
  clearLabel: string
  addLabel: (value: string) => string
}>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const root = ref<HTMLElement | null>(null)
const input = ref<HTMLInputElement | null>(null)
const list = ref<HTMLElement | null>(null)
const open = ref(false)
// Al abrir se ve la lista entera; solo se filtra cuando la persona escribe.
const typed = ref(false)
const query = ref(props.modelValue)
const active = ref(-1)

const norm = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')

const needle = computed(() => (typed.value ? norm(query.value) : ''))
const matches = computed(() => {
  const q = needle.value
  if (!q) return props.options
  // Primero la exacta, luego las que empiezan igual: Enter elige la más probable.
  const rank = (o: string) => (norm(o) === q ? 0 : norm(o).startsWith(q) ? 1 : 2)
  return props.options.filter((o) => norm(o).includes(q)).sort((x, y) => rank(x) - rank(y))
})
const canAdd = computed(() => Boolean(needle.value) && !props.options.some((o) => norm(o) === needle.value))
const rows = computed(() => [
  ...(canAdd.value ? [{ value: query.value.trim(), add: true }] : []),
  ...matches.value.map((value) => ({ value, add: false })),
])

watch(
  () => props.modelValue,
  (v) => {
    if (!open.value) query.value = v
  },
)
watch(active, async () => {
  await nextTick()
  list.value?.querySelector('.is-active')?.scrollIntoView({ block: 'nearest' })
})

function show() {
  open.value = true
  typed.value = false
  active.value = props.options.indexOf(props.modelValue)
}

function onFocus() {
  show()
  input.value?.select()
  // En el teléfono el teclado tapa media pantalla: el campo sube para que la lista se vea.
  if (matchMedia('(pointer: coarse)').matches) root.value?.scrollIntoView({ block: 'start', behavior: 'smooth' })
}

// Sin v-model: en Android el teclado compone el texto y v-model no filtraría hasta soltarlo.
function onInput(e: Event) {
  query.value = (e.target as HTMLInputElement).value
  open.value = true
  typed.value = true
  // Si hay coincidencias, Enter elige una existente; agregar exige tocar la fila de arriba.
  active.value = canAdd.value && matches.value.length ? 1 : 0
}

function pick(value: string) {
  emit('update:modelValue', value)
  query.value = value
  open.value = false
  input.value?.blur()
}

function close() {
  open.value = false
  query.value = props.modelValue
}

function onFocusout(e: FocusEvent) {
  if (!root.value?.contains(e.relatedTarget as Node | null)) close()
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    if (!open.value) return show()
    const n = rows.value.length
    if (!n) return
    const step = e.key === 'ArrowDown' ? 1 : -1
    active.value = active.value < 0 ? (step > 0 ? 0 : n - 1) : (active.value + step + n) % n
  } else if (e.key === 'Enter' && open.value) {
    // Enter elige la opción; no debe guardar el formulario entero.
    e.preventDefault()
    const row = rows.value[active.value]
    if (row) pick(row.value)
  } else if (e.key === 'Escape' && open.value) {
    // Escape cierra la lista, no el editor.
    e.stopPropagation()
    close()
  }
}
</script>

<template>
  <div ref="root" class="combo" @focusout="onFocusout">
    <input
      :id="id"
      ref="input"
      class="combo__input"
      type="text"
      role="combobox"
      autocomplete="off"
      autocapitalize="words"
      enterkeyhint="done"
      aria-autocomplete="list"
      :value="query"
      :placeholder="placeholder"
      :aria-expanded="open"
      :aria-controls="`${id}-list`"
      :aria-activedescendant="open && active >= 0 ? `${id}-opt-${active}` : undefined"
      @focus="onFocus"
      @click="open || show()"
      @input="onInput"
      @keydown="onKey"
    />
    <button
      v-if="modelValue"
      type="button"
      class="combo__clear"
      :aria-label="clearLabel"
      @pointerdown.prevent
      @click="pick('')"
    >
      <i class="fa-solid fa-xmark" aria-hidden="true"></i>
    </button>
    <i v-else class="fa-solid fa-magnifying-glass combo__icon" aria-hidden="true"></i>

    <div v-show="open" class="combo__pop">
      <p v-if="!needle" class="combo__hint">{{ hint }}</p>
      <ul :id="`${id}-list`" ref="list" class="combo__list" role="listbox">
        <li
          v-for="(row, i) in rows"
          :id="`${id}-opt-${i}`"
          :key="row.add ? '+' : row.value"
          class="combo__opt"
          :class="{ 'is-active': i === active, 'combo__opt--add': row.add }"
          role="option"
          :aria-selected="!row.add && row.value === modelValue"
          @pointerdown.prevent
          @click="pick(row.value)"
        >
          <i v-if="row.add" class="fa-solid fa-plus" aria-hidden="true"></i>
          <span>{{ row.add ? addLabel(row.value) : row.value }}</span>
          <i v-if="!row.add && row.value === modelValue" class="fa-solid fa-check" aria-hidden="true"></i>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped lang="scss">
.combo {
  position: relative;
  scroll-margin-top: 2.2rem;

  &__input {
    padding-right: 2.9rem;
    text-overflow: ellipsis;
  }

  &__icon,
  &__clear {
    position: absolute;
    top: 0;
    right: 0;
    width: 44px;
    height: 100%;
    max-height: 48px;
    @include flex(row, center, center);
    color: $ink-muted;
  }

  &__icon {
    pointer-events: none;
    font-size: 0.85rem;
  }

  &__pop {
    position: absolute;
    z-index: 5;
    top: calc(100% + 0.3rem);
    left: 0;
    right: 0;
    background: $surface;
    border: 1px solid $line;
    border-radius: $radius-sm;
    box-shadow: $shadow-md;
    overflow: hidden;
  }

  &__hint {
    padding: 0.55rem 0.9rem;
    font-size: 0.78rem;
    color: $ink-muted;
    background: $paper;
    border-bottom: 1px solid $line;
  }

  &__list {
    max-height: min(16rem, 42vh);
    overflow-y: auto;
    overscroll-behavior: contain;
    list-style: none;
  }

  &__opt {
    @include flex(row, center, flex-start, 0.6rem);
    min-height: 44px;
    padding: 0.5rem 0.9rem;
    font-size: 0.92rem;
    cursor: pointer;

    span {
      flex: 1 1 auto;
      min-width: 0;
      overflow-wrap: anywhere;
    }

    .fa-check {
      color: $accent-deep;
    }

    &.is-active,
    &:hover {
      background: $paper;
    }

    &--add {
      font-weight: 600;
      color: $accent-deep;
      background: $mint;
      border-bottom: 1px solid $line;

      &.is-active,
      &:hover {
        background: $mint-strong;
      }
    }
  }
}
</style>
