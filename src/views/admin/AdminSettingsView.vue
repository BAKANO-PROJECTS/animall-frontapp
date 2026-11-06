<script setup lang="ts">
import AdminShell from '@/components/admin/AdminShell.vue'
import AdminPageHeader from '@/components/admin/AdminPageHeader.vue'
import AdminEmpty from '@/components/admin/AdminEmpty.vue'
import AdminSwitch from '@/components/admin/AdminSwitch.vue'
import { adminCopy } from '@/components/admin/adminCopy'
import { useAdminSettings } from '@/composables/admin/useAdminSettings'

const copy = adminCopy.settings
const { contacts, whatsapp, enabled, noneActive, loading, saving, error, load, save } = useAdminSettings()
</script>

<template>
  <AdminShell>
    <AdminPageHeader :eyebrow="copy.eyebrow" :title="copy.title" :lead="copy.lead" />

    <AdminEmpty v-if="error" tone="error" icon="fa-solid fa-plug-circle-xmark" :message="`${copy.loadError}: ${error}`">
      <button type="button" class="btn btn--dark" @click="load">{{ adminCopy.dashboard.retry }}</button>
    </AdminEmpty>

    <form v-else class="settings" :aria-busy="loading" @submit.prevent="save">
      <h2 class="settings__title"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i> {{ copy.whatsappTitle }}</h2>

      <div v-for="c in contacts" :key="c.key" class="settings__field" :class="{ 'is-off': !enabled[c.key] }">
        <label :for="`wa-${c.key}`">{{ c.name }} · {{ c.label }}</label>
        <input
          :id="`wa-${c.key}`"
          v-model="whatsapp[c.key]"
          type="tel"
          inputmode="tel"
          autocomplete="off"
          required
          :disabled="loading"
          aria-describedby="wa-hint"
        />
        <AdminSwitch
          v-model="enabled[c.key]"
          :label="enabled[c.key] ? copy.active : copy.inactive"
          show-label
        />
      </div>
      <small id="wa-hint" class="settings__hint">{{ copy.hint }}</small>
      <p v-if="noneActive" class="settings__warn" role="status">
        <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> {{ copy.noneActive }}
      </p>

      <button type="submit" class="btn btn--dark btn--dot settings__save" :disabled="loading || saving || noneActive">
        {{ saving ? copy.saving : copy.save }}
      </button>
    </form>
  </AdminShell>
</template>

<style scoped lang="scss">
.settings {
  @include flex(column, stretch, flex-start, 0.9rem);
  max-width: 520px;

  &__title {
    @include flex(row, center, flex-start, 0.5rem);
    @include display(1.35rem, $ink);
  }

  &__field {
    @include flex(column, stretch, flex-start, 0.4rem);
    padding: 0.9rem;
    border: 1px solid $line;
    border-radius: $radius-sm;

    &.is-off input {
      opacity: 0.55;
    }
  }

  &__warn {
    @include flex(row, center, flex-start, 0.45rem);
    padding: 0.5rem 0.7rem;
    border-radius: $radius-sm;
    background: $warning-bg;
    color: #6b4d00;
    font-size: 0.8rem;
    font-weight: 600;
  }

  &__hint {
    margin-top: -0.4rem;
    font-size: 0.74rem;
    color: $ink-muted;
  }

  &__save {
    align-self: flex-start;
  }
}
</style>
