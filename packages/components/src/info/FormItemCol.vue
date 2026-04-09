<template>
  <component :is="_renderFormCol"/>
</template>
<script setup lang="jsx">
import {Col} from 'ant-design-vue';
import FormItemCom from './FormItemCom.vue';
import {onMounted, onUpdated, reactive, watch} from 'vue';

const {_prefix} = inject('GLOBAL_CONFIG', {})
const props = defineProps({
  spanW: Number,
  item: Object,
  customSpan: {
    type: Number,
    default: 0
  },
  colSpan: Number,
  columnNumber: Number,
  onChange: Function,
  compareData:Array,
  showDiff:Boolean,
})
const state = reactive({
  _span: 0
})
const attrs = useAttrs()
const _colRef = ref(null)
const _childW = ref([])
const _ctaDom = ref(null)
onMounted(() => {
  if (props.item.elementUIHint.editStyle === 'SelectMulti') {
    _ctaDom.value = _colRef.value.$el.getElementsByClassName('ant-select-selection-overflow')[0];
    if (!_ctaDom.value) return;
    if (state._span !== 24 && _collectChildW(_ctaDom.value) > _ctaDom.value.offsetWidth - 3) {
      //此处仅考虑两列表单，待优化
      state._span = 24
    }
  }
})
watch(() => props.item.elementUIHint.editStyle, (editStyle) => {
  if (editStyle === 'SelectMulti') {
    if (state._span !== 24 && _collectChildW(_ctaDom.value) > _ctaDom.value.offsetWidth - 3) {
      //此处仅考虑两列表单，待优化
      state._span = 24
    }
    if (state._span === 24 && _collectChildW(_ctaDom.value) < _ctaDom.value - 3) {
      state._span = 12
    }
  }
})
const _collectChildW = (dom) => {
  _childW.value = [];
  dom.childNodes.forEach((each, index) => {
    _childW.value.push(each.offsetWidth);
  });
  return _childW.value.reduce((pre, cur) => pre + cur, 0);
};
const _renderFormCol = () => {
  const isSelectMulti = props.item.elementUIHint.editStyle === 'SelectMulti';

  const _colSpan =props.item.elementUIHint.colspan>1?24/props.columnNumber*props.colSpan: props.customSpan || (isSelectMulti && state._span > 0
      ? state._span
      : props.item.elementUIHint.editStyle === 'TextArea'
          ? 24 : (props.spanW || 6 * props.colSpan * (4 / props.columnNumber)));
  return (
      <Col
          ref={_colRef}
          span={_colSpan}
          style={{display: props.item.elementUIHint.visible ? '' : 'none', width: '100%'}}
      >
        <div class={`${_prefix}-item-container`}>
          <FormItemCom {...attrs} {...props}/>
        </div>
      </Col>
  );
}
</script>
