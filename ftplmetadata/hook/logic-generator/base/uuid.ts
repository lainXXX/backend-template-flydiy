export class UUIDUtil {
    /**
     * 生成UUID
     * @param len 随机数的长度
     * @param radix 所包含的大小写字母及数字的个数（总共：62个，包含：10个数据、26个大写字母，26个小写字母）
     * @return string 随机数
     */
    public static uuid(): string {
        return this.random(32, 62);
    }

    /**
     * 生成随机数
     * @param len 随机数的长度
     * @param radix 所包含的大小写字母及数字的个数（总共：62个，包含：10个数据、26个大写字母，26个小写字母）
     * @return string 随机数
     */
    public static random(len: number, radix: number): string {
        const chars = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
        const uuid = [];
        let i = 0;
        radix = radix || chars.length;

        if (len) {
            // Compact form
            for (i = 0; i < len; i++) uuid[i] = chars[0 | Math.random() * radix];
        } else {
            // rfc4122, version 4 form
            let r;

            // rfc4122 requires these characters
            uuid[8] = uuid[13] = uuid[18] = uuid[23] = '-';
            uuid[14] = '4';

            // Fill in random data.  At i==19 set the high bits of clock sequence as
            // per rfc4122, sec. 4.1.5
            for (i = 0; i < 36; i++) {
                if (!uuid[i]) {
                    r = 0 | Math.random() * 16;
                    uuid[i] = chars[(i === 19) ? (r & 0x3) | 0x8 : r];
                }
            }
        }

        return uuid.join('');
    }

    /**
     * 深拷贝
     * @param obj 需要拷贝的对象
     * @return object 返回的深拷贝对象
     */
    public static deepClone(obj: any): any {
        if (obj === null || typeof obj !== 'object') {
            return obj;
        }

        if (Array.isArray(obj)) {
            const arrCopy = [];
            for (const item of obj) {
                arrCopy.push(this.deepClone(item));
            }
            return arrCopy;
        }

        const objCopy = {};
        for (const key in obj) {
            if (obj.hasOwnProperty(key)) {
                objCopy[key] = this.deepClone(obj[key]);
            }
        }
        return objCopy;
    }
}
