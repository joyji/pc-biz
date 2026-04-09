<template>
    <component :is="_renderRangePicker" />
</template>
<script setup lang="jsx">
import { DatePicker } from 'ant-design-vue';
import dayjs from 'dayjs';
import { getCompLocale } from '../../utils/locale';

const COMPONENT_NAME = 'RoMonthRangePicker'
defineOptions({
  name: COMPONENT_NAME,
})

const props = defineProps({
    placeholder: {
        type: Array,
        default: () => ['开始月份', '结束月份']
    },
    style: {
        type: Object,
        default: () => { }
    },
    format: {
        type: String,
        default: 'YYYY-MM'
    },
    value: {
        type: Array,
        default: () => []
    },
    locale: String,
    onChange: Function
})
watch(
  () => props.value,
  (newValue, oldValue) => {
    if(!newValue||!newValue.length){
      state.monthRange = []
      return;
    }
    if (newValue !== oldValue) {
      state.monthRange = newValue.map((item) => handleMillisecondValue(item))
    }
  }
)
const handleMillisecondValue = (value) => {
    const lo = props.locale || 'zh';
    return (value && dayjs(value).locale(lo)) || null;
};
const state = reactive({
    monthRange: props.value && props.value.map(item => handleMillisecondValue(item))
})
const handlePanelChange = (value) => {
    const valueArray = value.map(item => {
        return item?.format(props.format);
    });
    state.monthRange = value
    props.onChange && props.onChange(valueArray);
};
const onChange = (value) => {
    state.monthRange = value
    props.onChange && props.onChange(value);
};
const _renderRangePicker = () => {
    return (
        <DatePicker.RangePicker
            placeholder={props.placeholder}
            style={props.style}
            format={props.format}
            value={state.monthRange}
            mode={['month', 'month']}
            onChange={onChange}
            onPanelChange={handlePanelChange}
            locale={getCompLocale()}
        />
    );
}
</script>
<style lang="less"></style>
