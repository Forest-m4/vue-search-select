<template>
  <div class="w-full max-w-sm">
    <p v-if="error" class="text-red-500 text-sm mb-2">
      {{ error }}
    </p>

    <input
      v-model="search"
      type="text"
      placeholder="Поиск..."
      class="w-full px-3 py-2 mb-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
    />

    <p v-if="loading" class="text-gray-500 text-sm mb-2">Загрузка...</p>

    <select
      v-model="modelValue"
      class="w-full px-3 py-2 border rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-blue-400"
    >
      <option :value="null">Выберите значение</option>
      <option
        v-for="item in displayItems"
        :key="item.value"
        :value="item.value"
      >
        {{ item.label }}
      </option>
    </select>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue";

interface Item {
  value: number;
  label: string;
}

const props = defineProps<{
  items: Item[];
  sourceUrl: string;
  defaultValue?: number;
}>();

const modelValue = defineModel<number | null>({
  default: (props) => props.defaultValue ?? null,
});

const search = ref("");
const serverResults = ref<Item[]>([]);
const loading = ref(false);
const error = ref("");

const localResults = computed(() => {
  if (!search.value) return props.items;
  const searchLower = search.value.toLowerCase();
  return props.items.filter((item) =>
    item.label.toLowerCase().includes(searchLower),
  );
});

const displayItems = computed(() => {
  if (localResults.value.length > 0) return localResults.value;
  return serverResults.value;
});

let debounceTimer: ReturnType<typeof setTimeout> | null = null;
let abortController: AbortController | null = null;

const fetchFromServer = async (query: string) => {
  abortController = new AbortController();
  loading.value = true;
  error.value = "";

  try {
    const response = await fetch(
      `${props.sourceUrl}?q=${encodeURIComponent(query)}`,
      { signal: abortController.signal },
    );

    const data = await response.json();
    serverResults.value = Array.isArray(data) ? data : [];

    if (localResults.value.length === 0 && serverResults.value.length === 0) {
      error.value = "Не найдено";
    }
  } catch (err: any) {
    if (err.name !== "AbortError") {
      error.value = "Ошибка загрузки";
      console.error("Search error:", err);
    }
  } finally {
    loading.value = false;
  }
};

watch(search, (newQuery, oldQuery) => {
  error.value = "";

  if (abortController) {
    abortController.abort();
    abortController = null;
  }

  if (newQuery !== oldQuery) {
    serverResults.value = [];
  }

  if (debounceTimer) {
    clearTimeout(debounceTimer);
    debounceTimer = null;
  }

  const hasLocalResults = localResults.value.length > 0;
  const isLongEnough = newQuery.length >= 3;

  if (isLongEnough && !hasLocalResults) {
    debounceTimer = setTimeout(() => {
      fetchFromServer(newQuery);
    }, 300);
  }
});
</script>
