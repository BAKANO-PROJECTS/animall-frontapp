<script setup lang="ts">
import AdminShell from '@/components/admin/AdminShell.vue'
import AdminPageHeader from '@/components/admin/AdminPageHeader.vue'
import AdminEmpty from '@/components/admin/AdminEmpty.vue'
import { adminCopy } from '@/components/admin/adminCopy'
import { useAdminSettings } from '@/composables/admin/useAdminSettings'

const copy = adminCopy.settings
const { contacts, form, loading, saving, error, load, save } = useAdminSettings()
</script>

<template>
  <AdminShell>
    <AdminPageHeader :eyebrow="copy.eyebrow" :title="copy.title" :lead="copy.lead" />

    <AdminEmpty v-if="error" tone="error" icon="fa-solid fa-plug-circle-xmark" :message="`${copy.loadError}: ${error}`">
      <button type="button" class="btn btn--dark" @click="load">{{ adminCopy.dashboard.retry }}</button>
    </AdminEmpty>

    <form v-else class="settings" :aria-busy="loading" @submit.prevent="save">
      <h2 class="settings__title"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i> {{ copy.whatsappTitle }}</h2>

      <div v-for="c in contacts" :key="c.key" class="settings__field">
        <label :for="`wa-${c.key}`">{{ c.name }} · {{ c.label }}</label>
        <input
          :id="`wa-${c.key}`"
          v-model="form[c.key]"
          type="tel"
          inputmode="tel"
          autocomplete="off"
          required
          :disabled="loading"
          aria-describedby="wa-hint"
        />
      </div>
      <small id="wa-hint" class="settings__hint">{{ copy.hint }}</small>

      <button type="submit" class="btn btn--dark btn--dot settings__save" :disabled="loading || saving">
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
