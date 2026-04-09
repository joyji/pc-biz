<template>
    <component :is="_getComponent"></component>
</template>
<script setup lang="jsx">
import { Dropdown } from 'ant-design-vue';
import { Icon } from '../index';
import OverlayCom from './overlaycom';

const { _prefix } = inject('GLOBAL_CONFIG', {})
const props = defineProps({
    sortfields: {
        type: Array,
        default: () => []
    },
    sortFields: Function,
})
const state = reactive({
    visible: false
})
const handleVisibleChange = (flag) => {
    state.visible = flag
};
const closeDropDown = () => {
    state.visible = false
};
const _getComponent = () => {
    return (
        <Dropdown
            overlay={
              <OverlayCom
                  closeDropDown={closeDropDown}
                  sortfields={props.sortfields}
                  sortFields={props.sortFields}
              />}
            trigger={['click']}
            overlayClassName={`${_prefix}-droptable-sort`}
            onOpenChange={handleVisibleChange}
            open={state.visible}
        >
            <Icon style={{ transform: 'rotateZ(90deg)' }} type="fa-exchange" />
        </Dropdown>
    );
}
</script>
