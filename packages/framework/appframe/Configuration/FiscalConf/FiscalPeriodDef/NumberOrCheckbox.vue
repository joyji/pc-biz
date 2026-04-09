<template>
    <component :is='render'></component>
</template>

<script setup lang="jsx">
import { Checkbox, InputNumber } from 'ant-design-vue';
import { computed } from 'vue';

const props = defineProps(["record", "column", "onChange"])
const state = reactive({
    value: props.record[props.column]
});

const checkBoxOnChange = (e) => {
    let checked = e.target.checked;
    if (checked) {
        state.value = 0;
    } else {
        state.value = null;
    }
    props.onChange && props.onChange(state.value);
}

const inputNumberOnChange = (value) => {
    state.value = value;
    props.onChange && props.onChange(state.value);
}

const OptionalCheckbox = computed(() => (
    <Checkbox onChange={e => checkBoxOnChange(e)} checked={state.value === 0}>月末</Checkbox>
))

const render = () => {
    return (
        <div style={{ 'display': 'flex' }}>
            <InputNumber
                placeholder={'请输入'}
                disabled={state.value === 0}
                value={state.value}
                min={0}
                max={31}
                onChange={inputNumberOnChange}
                addonAfter={OptionalCheckbox.value}
            />
        </div>
    )
}

</script>