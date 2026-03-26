<template>
  <div class="min-h-screen flex items-center justify-center p-4">
    <SearchSelect
      v-model="selected"
      :items="items"
      source-url="/api/search"
      :default-value="2"
    />
  </div>
</template>

<script setup lang="ts">
const selected = ref<number | null>(null);

const items = [
  { value: 1, label: "Яблоко" },
  { value: 2, label: "Банан" },
  { value: 3, label: "Апельсин" },
  { value: 4, label: "Манго" },
];
</script>
