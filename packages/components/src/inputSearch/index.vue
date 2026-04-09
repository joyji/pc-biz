<template>
    <div class="ro-fuzzy-search-container">
      <a-input
        v-model:value="searchQuery"
        :placeholder="props.placeholder"
        :loading="searchService.isLoading"
        @input="handleInput"
        @blur="handleBlur"
        @focus="handleFocus"
        :disabled="disabled"
        autocomplete="off"
      />
      <!-- 下拉结果面板 -->
      <ul
          class="ro-input-select-list"
          v-show="isDropdownVisible"
          >
          <li v-for="(item,idx) in searchService.results" :key="idx"
              @click="(e)=>handleSelectItem(item)"
              @mouseover="handleMouseOver"
              @mouseout="handleMouseOut"
            >
              {{item[props.displayField]}}
          </li>
      </ul>      
    </div>
</template>
  
<script setup lang="jsx">
  import { ref, watch, nextTick, onUnmounted } from 'vue'; 
  
  const COMPONENT_NAME = 'RoInputSearch'
  defineOptions({
    name: COMPONENT_NAME,
  })

  // 搜索服务类 - 封装搜索相关的逻辑和状态
class SearchService {
  constructor(options) {
    // 初始化配置
    this.displayField = options.displayField || 'name';
    this.delay = options.delay || 300; // 输入延迟，避免频繁查询
    this.getRemote = options.getRemote; // 远程获取数据的方法
    
    // 状态管理
    this.results = [];
    this.isLoading = false;
    this.timer = null;
    this.abortController = null; // 用于取消前一次请求
    this.lastQuery = ''; // 记录最后一次查询，避免重复请求
  }
  
  // 执行搜索 - 调用远程接口
  async search(query) {
    // 清除之前的定时器
    if (this.timer) {
      clearTimeout(this.timer);
    }
    
    // 如果查询为空，直接返回空结果
    if (!query || query?.trim() === '') {
      this.results = [];
      this.isLoading = false;
      return this.results;
    }
    
    // 如果和上次查询相同，不重复请求
    if (query === this.lastQuery) {
      return this.results;
    }
    
    return new Promise((resolve) => {
      // 显示加载状态
       this.isLoading = true;
      
      // 延迟执行搜索，避免输入过程中频繁查询
      this.timer = setTimeout(async () => {
        try {
          // 取消前一次未完成的请求
          if (this.abortController) {
            this.abortController.abort();
          }
          
          // 创建新的AbortController
          this.abortController = new AbortController();
          
          // 调用远程接口获取数据
          const results = await this.getRemote(query, {
            signal: this.abortController.signal
          });
          
          // 存储查询和结果
          this.lastQuery = query;
          this.results = results || [];
          this.isLoading = false;
          resolve(this.results);
        } catch (error) {
          // 忽略取消请求的错误
          if (error.name !== 'AbortError') {
            console.error('搜索出错:', error);
          }
          this.results = [];
          this.isLoading = false;
          resolve([]);
        }
      }, this.delay);
    });
  }
  
  // 清除搜索状态
  clear() {
    if (this.timer) {
      clearTimeout(this.timer);
    }
    if (this.abortController) {
      this.abortController.abort();
    }
    this.results = [];
    this.isLoading = false;
    return this;
  }
  
  // 销毁时清理
  destroy() {
    this.clear();
    this.getRemote = null;
  }
}
  
  // 组件属性定义
  const props = defineProps({
    // 远程获取数据的方法，必须返回Promise
    getRemote: {
      type: Function,
      required: true,
      validator: (fn) => typeof fn === 'function'
    },
    // 用于显示的字段名
    displayField: {
      type: String,
      default: 'name'
    },
    // 搜索延迟时间(毫秒)
    delay: {
      type: Number,
      default: 300,
      validator: (value) => value >= 0
    },
    // 是否禁用
    disabled: {
      type: Boolean,
      default: false
    },
    // 初始值
    modelValue: {
      type: String,
      default: ''
    },
    placeholder:{
      type:String,
      default:'请输入'
    },
    onFocus:Function,
    onBlur:Function,
    onChange:Function,
  });
  
  // 组件事件定义
  const emit = defineEmits(['select', 'search', 'update:modelValue', 'clear']);
  
  // 搜索输入值，双向绑定
  const searchQuery = ref(props.modelValue);
  // 下拉框可见性
  const isDropdownVisible = ref(false);
  
  // 初始化搜索服务
  const searchService = new SearchService({
    getRemote: props.getRemote,
    displayField: props.displayField,
    delay: props.delay
  });
  
  // 监听modelValue变化
  watch(
    () => props.modelValue,
    (newValue) => {
      searchQuery.value = newValue;
    }
  );
  
  // 监听搜索值变化，触发双向绑定
  watch(
    () => searchQuery.value,
    (newValue) => {
      emit('update:modelValue', newValue);
    }
  );
  
  // 处理输入事件
  const handleInput = async () => {
    // 如果禁用或值为空，清空结果
    if (props.disabled) return;
    
    // 执行搜索
    const results = await searchService.search(searchQuery.value);
    emit('search', searchQuery.value, results);
    // 控制下拉框显示
    isDropdownVisible.value = searchQuery.value && results.length > 0;

    props.onChange && props.onChange(searchQuery.value,results);
  };
  
  // 处理选中项
  const handleSelectItem = (item) => {
    const displayValue = item[props.displayField];
    searchQuery.value = displayValue;
    isDropdownVisible.value = false;
    emit('select', item);
    emit('update:modelValue', displayValue);
  };
  
  // 处理焦点事件
  const handleFocus = async () => { 
    if (searchQuery.value?.trim()) {
      await searchService.search(searchQuery.value);
      isDropdownVisible.value = searchService.results?.length > 0;

      props.onFocus && props.onFocus(searchQuery.value);
    }
  };
  
  // 处理失焦事件
  const handleBlur = () => {
    // 延迟隐藏，确保点击选项能被捕获
    nextTick(() => {
      const timer = setTimeout(() => {
        isDropdownVisible.value = false;

        props.onBlur && props.onBlur(searchQuery.value);

      }, 200);
      
      // 清理定时器
      return () => clearTimeout(timer);
    });
  };
  
  const handleMouseOut = (e)=>{
    e.target.style.backgroundColor='#FFFFFF'
  }
  const handleMouseOver = (e) =>{
    e.target.style.backgroundColor='rgba(0,0,0,0.05)'
  }
  
  // 组件卸载时清理
  onUnmounted(() => {
    searchService.destroy();
  });
</script>
  