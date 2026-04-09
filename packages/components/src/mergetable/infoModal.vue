<template>
    <component :is="_render" />
</template>
<script setup lang="jsx">
import { Form, InputNumber, Radio, Select } from 'ant-design-vue';
import { Text, TextArea } from '../index';
import * as components from '../index';
const { Option } = Select;
const FormItem = Form.Item;
const _this = getCurrentInstance().proxy
const { _prefix } = inject('GLOBAL_CONFIG', {})
const props = defineProps({
    columns: {
        type: Array,
        default: () => []
    },
    record: {
        type: Object,
        default: () => { }
    },
    type: String,
    code: String,
    passValArray: {
        type: Array,
        default: () => []
    },
    editCellArray: {
        type: Array,
        default: () => []
    },
    table: String
})
const formRef = ref(null)

const validatorKey = async (rule, value) => {
    const isRepeat = props.columns.findIndex(column => column.key === value);
    if (props.record) {
        if (isRepeat > -1 && props.record.key !== value) {
            return Promise.reject('该key值已使用');
        }
    } else {
        if (isRepeat > -1) {
            return Promise.reject('该key值已使用');
        }
    }
    return Promise.resolve();
};
const validateHtmlStyle = async (rule, value) => {
    if (value) {
        if (!isJSON(value)) {
            return Promise.reject('请输入JSON格式数据');
        }
    }
    return Promise.resolve();
};
function isJSON(str) {
    if (typeof str == 'string') {
        try {
          const obj = JSON.parse(str);
          return !!(typeof obj == 'object' && obj);

        } catch (e) {
            return false;
        }
    }
}
const _render = () => {
    const formItemLayout = {
        labelCol: { span: 8 },
        wrapperCol: { span: 16 },
    };
    if (props.type === 'addRow') {
        return (
            <div>
                <Form ref={formRef}>
                    {props.columns.map(column => {
                        return (
                            <FormItem
                                {...formItemLayout}
                                label={column.title}
                                wrapperCol={{ span: 16 }}
                                key={column.key}
                                rules={[{ required: false }]}
                                name={column.key}
                            >
                                <Text />
                            </FormItem>
                        );
                    })}
                    <FormItem
                        {...formItemLayout}
                        label={'是否继承合并属性'}
                        wrapperCol={{ span: 16 }}
                        name={'isInherit'}
                        initialValue={true}
                    >
                        <Radio.Group>
                            <Radio value={true}>是</Radio>
                            <Radio value={false}>否</Radio>
                        </Radio.Group>
                    </FormItem>
                    <FormItem
                        {...formItemLayout}
                        label={'新增行数'}
                        wrapperCol={{ span: 16 }}
                        name={'addRowNum'}
                        rules={[{ required: true }]}
                        initialValue={1}
                    >
                        <InputNumber min={1} />
                    </FormItem>
                </Form>
            </div>
        );
    } else if (props.type === 'changeCellStyle') {
        return <div>
            <Form ref={formRef}>
                <FormItem
                    {...formItemLayout}
                    label="小数位数"
                    wrapperCol={{ span: 16 }}
                    style={{ display: props.table === 'tbody' ? '' : 'none' }}
                    name={'decimalDigits'}
                    rules={[{ required: false }]}
                    initialValue={props.record?.elementUIHint?.[props.code]?.decimalDigits}
                >
                    <InputNumber min={0} />
                </FormItem>
                <FormItem
                    {...formItemLayout}
                    label={'HTML样式'}
                    wrapperCol={{ span: 16 }}
                    name={'htmlStyle'}
                    rules={[{ required: false },
                    { validator: (rule, value, callback) => validateHtmlStyle(rule, value, callback) }]}
                    initialValue={JSON.stringify(props.record?.elementUIHint?.htmlStyle || props.record?.elementUIHint?.[props.code]?.htmlStyle)}
                >
                    <Text />
                </FormItem>
                <FormItem
                    {...formItemLayout}
                    label={'是否可编辑'}
                    wrapperCol={{ span: 16 }}
                    name={'isEdit'}
                    rules={[{ required: false }]}
                    initialValue={props.record?.elementUIHint?.isEdit || props.record?.elementUIHint?.[props.code]?.isEdit || false}
                >
                    <Radio.Group>
                        <Radio value={true}>是</Radio>
                        <Radio value={false}>否</Radio>
                    </Radio.Group>
                </FormItem>
                <FormItem
                    {...formItemLayout}
                    label={'可编辑单元格项'}
                    wrapperCol={{ span: 16 }}
                    name={'editField'}
                    style={{ display: props.table === 'tbody' ? '' : 'none' }}
                    rules={[{ required: false },
                    { validator: (rule, value, callback) => validateHtmlStyle(rule, value, callback) }]}
                    initialValue={props.record?.elementUIHint?.[props.code]?.editField}
                >
                    <TextArea />
                </FormItem>
                <FormItem
                    {...formItemLayout}
                    label={'单元格格式'}
                    wrapperCol={{ span: 16 }}
                    name={'cellStyle'}
                    style={{ display: props.table === 'tbody' ? '' : 'none' }}
                    initialValue={props.record?.elementUIHint?.[props.code]?.cellStyle || 'Text'}
                >
                    <Select>
                        <Option value="Text">文本框</Option>
                        <Option value="TextArea">多行文本框</Option>
                        <Option value="DatePicker" >日期选择</Option>
                        <Option value="Currency">金额输入框</Option>
                        <Option value="Double">整数输入框</Option>
                        <Option value="Integer">小数输入框</Option>
                    </Select>
                </FormItem>
            </Form>
        </div>;
    } else if (props.type === 'changColumnProp') {
        return <div>
            <Form ref={formRef}>
                <FormItem
                    {...formItemLayout}
                    label={'title'}
                    wrapperCol={{ span: 16 }}
                    name={'title'}
                    rules={[{ required: true }]}
                    initialValue={props.record.title}
                >
                    <Text />
                </FormItem>
                <FormItem
                    {...formItemLayout}
                    label={'key'}
                    wrapperCol={{ span: 16 }}
                    name={'key'}
                    rules={[{ required: true },
                    { validator: (rule, value, callback) => validatorKey(rule, value, callback) }]}
                    initialValue={props.record.key}
                >
                    <Text />
                </FormItem>
                <FormItem
                    {...formItemLayout}
                    label={'width'}
                    wrapperCol={{ span: 16 }}
                    name={'width'}
                    initialValue={props.record.width}
                >
                    <Text />
                </FormItem>
            </Form>
        </div>;
    } else if (props.type === 'editCell') {
        return <div id={`${_prefix}-mergetable-info`}>
            <Form ref={formRef}>
                {props.editCellArray.map(editCell => {
                    let Comp = components['Text'];
                    if (editCell?.style === 'DatePicker' || editCell?.style === 'Currency') {
                        Comp = components[editCell.style];
                    }
                    return (
                        <FormItem
                            {...formItemLayout}
                            label={editCell.label}
                            wrapperCol={{ span: 16 }}
                            key={editCell.key}
                            name={editCell.key}
                            rules={[{ required: false }]}
                            initialValue={props.passValArray[props.passValArray.findIndex(passVal => passVal.key === editCell.key)]?.value || editCell.value}
                        >
                            <Comp item={{ dataType: editCell?.style }} containerId={'ro-mergetable-info'} />
                        </FormItem>
                    );
                })}
            </Form>
        </div>;
    }
    return (
        <div>
            <Form ref={formRef}>
                <FormItem
                    {...formItemLayout}
                    label={'title'}
                    wrapperCol={{ span: 16 }}
                    name={'title'}
                    rules={[{ required: true }]}
                >
                    <Text />
                </FormItem>
                <FormItem
                    {...formItemLayout}
                    label={'key'}
                    wrapperCol={{ span: 16 }}
                    name={'key'}
                    rules={[{ required: true },
                    { validator: (rule, value, callback) => validatorKey(rule, value, callback) }]}
                >
                    <Text />
                </FormItem>
            </Form>
        </div>);
}
</script>
