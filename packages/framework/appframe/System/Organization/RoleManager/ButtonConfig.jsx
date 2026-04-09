import { defineComponent, onBeforeMount, ref } from "vue";
import { Button, Table, rest } from '@amix/components';
import {utils} from '@amix/tools';
import './style/index.less';

const { parseParam } = utils

export default defineComponent({
    name:'ButtonConfig',
    inheritAttrs:false,
    props:{
        record:Object,
        extraOptions:Array,
        getList:Function
    },
    setup(props, { expose }){
        const loading = ref(false)
        const dataSource = ref([])
        const list = ref(props.getList([]))
        const columns = [{
            title: '权限代码',
            key: 'buttonCode',
            dataIndex: 'buttonCode' 
        }, {
            title: '自定义按钮名',
            key: 'buttonName',
            dataIndex: 'buttonName',
            render: (text, record, i) => {
                return <Text value={record.buttonName} onChange={(value) => handleValueChange(value, record)}/>
            } 
        }, {
            title: '操作',
            key: 'operation',
            dataIndex: 'operation',
            render: (text, record, i) => {
                return <Icon type="Icon-Btn-Delete1" onClick={() => deleteRow(record)}/>
            }
        }]
        const mapObj = new Map()
        const deleteArr = new Set()
        let index = undefined

        onBeforeMount(() => {
            rest.post(`/auth/buttonPermit/getButtonsMappingByDataFormId`,{}, {
                data: parseParam({dataformId: props.record?.dataformId}),
                headers: {
                     'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
                      'X-Requested-With': 'XMLHttpRequest'
                }
            }).then(res => {
                res.forEach(item => {
                    mapObj.set(item.buttonCode, item.buttonName)
                    props.record.currw = setRw(props.record.currw, item.buttonCode)
                    if (!props.record.currw.includes(item.buttonCode)) {
                        props.record.rw = setRw(props.record.rw, item.buttonCode);
                    }
                })
                let keys = res.map(item => item.buttonCode).sort((a, b) => a - b);
                let index1 = props.extraOptions.findLastIndex(item => keys.includes(item.value));
                let index2 = props.extraOptions.findLastIndex(item => list.value.map(item => item.value).includes(item.value));
                index = Math.max(index1, index2);
                dataSource.value = res,
                loading.value = false
            }).catch(err => console.log(err))
        })
        function setRw(string, value){
            if (string === '') {
                string = value;
            } else {
                let temp = string.split(',');
                temp = [...new Set(temp).add(value)];
                string = temp.join(',');
            }
            return string
        }
        function handleValueChange(value, target){
            let data = [...dataSource.value];
            let index = data.findIndex(item => item.buttonCode === target.buttonCode);
            if (index > -1) {
                data.splice(index,1,{buttonName: value, buttonCode: target.buttonCode,dataformId: props.record?.dataformId});
                dataSource.value = data
            }
            mapObj.set(target.value, value)
        }
        function removeRw(string, target){
            let temp = string.split(',');
            temp = temp.filter(item => item!==target.buttonCode);
            return temp.join(',');
        }
        function deleteRow(){
            props.record.rw = removeRw(props.record.rw, target);
            props.record.currw = removeRw(props.record.currw, target);
            mapObj.delete(target.buttonCode);
            deleteArr.add(target.buttonCode);
            let data = [...dataSource.value];
            let index = data.findIndex(item => item.buttonCode === target.buttonCode);
            if (index > -1) {
                data.splice(index,1);
                dataSource.value = data
            }
        }
        function add(){
            ++index;
            let listItem = props.extraOptions[index];
            mapObj.set(listItem.value, listItem.label);
            props.record.rw = setRw(props.record.rw, listItem.value);
            props.record.currw = setRw(props.record.currw, listItem.value)
            dataSource.value = [...dataSource.value, {buttonCode: listItem.value, buttonName: listItem.label, dataformId: props.record?.dataformId}]
        }
        function getDataSource(){
            return dataSource.value
        }
        expose({
            getDataSource,
            deleteArr
        })
        return () => (
            <div className='dataFormPermission-buttonConfig'>
                <div>
                    <Button
                        icon="Icon-Btn-Add-2"
                        type="primary"
                        onClick={add}
                    >
                        添加
                    </Button>
                    <Table
                        columns={columns}
                        dataSource={dataSource.value}
                        bordered
                        size='small'
                        pagination={false}
                        loading={loading.value}
                    />
                </div>
            </div>
        )
    }
})