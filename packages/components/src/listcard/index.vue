<template>
    <component :is="_render" />
</template>
<script setup lang="jsx">
import { computed, getCurrentInstance, provide, reactive } from 'vue';
import CardItem from './carditem.vue'
import { ListItem } from '..';

const COMPONENT_NAME = 'RoListCard'
defineOptions({
  name: COMPONENT_NAME,
})

const props = defineProps({
    cardReady: Function,
    labelWidth: [Number, String],
    majorKey: String,
    compareL: Boolean,
    compareR: Boolean,
    compareProps: Object,
    showDiff: Boolean
})
const state = reactive({
    diffDataSource: []
})
provide('cardCompare', computed(() => ({
    diffDataSource: state.diffDataSource,
    setDiffDataSource: setDiffData
})))
const _this = getCurrentInstance().proxy;
const listcardcols = ref(([]))
const dicts = ref(null)
const dataReady = (voList) => {
    _this.voList = voList;
    listcardcols.value = voList.getMeta()['elements'];
    dicts.value = voList.getDicts();
    voList.setRowTemplate((paginationData, row, rowIndex) => {
        return (
            <CardItem
                dicts={dicts.value}
                record={row}
                columns={listcardcols.value}
                compare={props.compareL || props.compareR}
                compareL={props.compareL}
                labelW={props.labelWidth}
                majorKey={props.majorKey}
            />
        );
    });
    const cardInstat = {
        getData: voList.getData,
        hiddenFields: hiddenFields,
        setRowTemplate: voList.setRowTemplate
    };
    props.cardReady && props.cardReady(cardInstat);
}
const hiddenFields = ({ rowIds, fields }) => {
    if (!rowIds || !fields) {
        return void 0;
    }
    const _rowIds = [].concat(rowIds), _fields = [].concat(fields);
    _this.voList.setRowTemplate((paginationData, row, rowIndex) => {
        const _id = row[props.majorKey];
        const _cols = _rowIds.includes(_id) ? listcardcols.value.filter(fit => !_fields.includes(fit['code'])) : listcardcols.value;
        return (
            <CardItem
                dicts={dicts.value}
                record={row}
                columns={_cols}
                compare={props.compare}
                labelW={props.labelWidth}
            />
        );
    });
};
const setDiffData = (v) => {
    state.diffDataSource = v
};
const _render = () => {
    return (
        <ListItem
            {...props}
            dataReady={dataReady}
            hiddenSearch={true}
        />
    )
}
</script>
<style lang="less">
@import url('./style/index.less');
</style>
