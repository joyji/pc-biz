<template>
  <component :is="renderAuthorizeInfo" />
</template>
<script setup lang='jsx'>
import {Message, DetailInfo, DataTablePicker, DateTimePicker} from '@amix/components';
import {cache} from '@amix/tools';
const { proxy } = getCurrentInstance();
const _this = proxy; 
const props = defineProps({
    settingId:String,
    readOnly:Boolean,
    refresh:Function,
    rows:Object
})
const formReady = (voinfo) => {
        _this.voinfo = voinfo;
        _this.voinfo.setItemTemplate('startDate', () => {
            return (
                <DateTimePicker />
            );
        });
        _this.voinfo.setItemTemplate('endDate', () => {
            return (
                <DateTimePicker />
            );
        });

        _this.voinfo.setItemSuffix('asigneeName',() => {
            return (
                <DataTablePicker
                    dataFormId="system-AuthSelectUserList"
                    pageSize={10}
                    contextPath="config"
                    params={{userId:cache.getUser().id}}
                    title = "委托人员选择"
                    onOk={(e, row) => {
                        row && _this.voinfo.setData({
                            asigneeId: row.id,
                            asigneeName: row.name
                        });
                    }}
                />
            );
        });
    };

    const dataReady = (voinfo) =>{
        _this.voinfo = voinfo;
        _this.voinfo.setValue("assignorId", cache.getUser().id);
        _this.voinfo.setValue("assignorName", cache.getUser().name);
        // if(props.settingId==undefined || props.settingId==null){
          let procDefKeys =props.rows.map(i => i.procDefKey).join(",");
          let procNames =props.rows.map(i => i.procName).join(",");
          _this.voinfo.setValue("procDefKeys", procDefKeys);
          _this.voinfo.setValue("procNames", procNames);
        // }
    };

    const AuthorizeInfoSave = (cb) => {
        _this.voinfo.saveData((err, values) => {
            if (err) {
                Message.error(langData.base.appframe.system.saveFailed);
            } else {
                const {refresh} = props;
                refresh && refresh();
            }
            cb(err, values);
        });
    };
    const renderAuthorizeInfo = () => {
         return (
            <DetailInfo
                dataFormId="system-AuthorizeInfo"
                formReady={formReady}
                dataReady={dataReady}
                params={{settingId: props.settingId}}
                reading={props.readOnly}
                contextPath="workflow"
            />
        );
    }
    defineExpose({
        AuthorizeInfoSave
    })
</script>
