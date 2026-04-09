<script lang="jsx" setup>


    import {DataTable} from "@amix/components";
    
    import MessageDetailInfo from './MessageDetailInfo.vue';
    let _this  = getCurrentInstance().proxy;



    const render =  () =>  {
        return (
            <DataTable
                dataFormId="configuration-MessageList"
                autoScroll={true}
                pageSize={20}
                formReady={(volist) => {
                    volist.setColumnTemplate('title', (text, record, index) => {
                        return (
                            <a onClick={() => {

                                if (record.haveRead !== 'Y') {
                                    _this.$rest.post(`/common/message/readMessage/${record.id}`, {})
                                }

                                _this.$openModal(<MessageDetailInfo />,{
                                    defaultButton: true,
                                    id: record.id,
                                    onOk: (modal, component, btn) => {
                                        modal.close();
                                    }
                                });
                            }}>{text}</a>
                        )
                    })
                }}
            />
        )
    }
</script>

<template>
    <component :is='render'></component>
</template>

<style lang="less">

</style>