import { defineComponent } from "vue"
import { Message, DetailInfo } from "@amix/components"

export default defineComponent({
    inheritAttrs:false,
    props:{
        id:String,
        enabled:String|null,
        refresh:Function|undefined
    },
    setup(props){
        let voInfo
        function dataReady(voInfo){
            voInfo = voInfo;
            if (props.id) {
                voInfo.setItemVisible('id', true);
            }
            voInfo.setValue('id', props.id);
            voInfo.setValue('enabled', props.enabled);
        }
        function menuInfoSave(cb){
            voInfo.saveData((err, values) => {
                if (err) {
                    Message.error(langData.base.appframe.system.saveFailed);
                } else {
                    props.refresh && props.refresh();
                }
                cb(err, values);
            });
        }
        return () => (
            <DetailInfo
                dataFormId="system-MenuPermissionInfo"
                dataReady={dataReady}
                params={{ id: props.id, enabled: props.enabled }}
            />
        )
    }
})
