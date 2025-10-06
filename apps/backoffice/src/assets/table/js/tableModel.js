const SMALL_SIZE = 80;
const AVERAGE_SIZE = SMALL_SIZE*1.3;
const BIG_SIZE = SMALL_SIZE*1.6;

const TABLE_MODEL = {
    square : {
        big : {
            shape : 'Big.Square',
            width: BIG_SIZE,
            height: BIG_SIZE
        },
        average : {
            shape : 'Fit.Square',
            width: AVERAGE_SIZE,
            height: AVERAGE_SIZE
        },
        small : {
            shape : 'Small.Square',
            width: SMALL_SIZE,
            height: SMALL_SIZE
        }
    },
    circle : {
        big : {
            shape : 'Big.Circle',
            width: BIG_SIZE,
            height: BIG_SIZE
        },
        average : {
            shape : 'Fit.Circle',
            width: AVERAGE_SIZE,
            height: AVERAGE_SIZE
        },
        small : {
            shape : 'Small.Circle',
            width: SMALL_SIZE,
            height: SMALL_SIZE
        }
    },
    rectangle : {
        big : {
            shape : 'Big.Rectangular',
            width: BIG_SIZE * 1.5,
            height: BIG_SIZE
        },
        average : {
            shape : 'Fit.Rectangular',
            width: AVERAGE_SIZE * 1.5,
            height: AVERAGE_SIZE
        },
        small : {
            shape : 'Small.Rectangular',
            width: SMALL_SIZE *1.52,
            height: SMALL_SIZE
        }
    }
};

const BED_MODEL = {
    vertical : {
        shape: 'Bed.Vertical',
        width: BIG_SIZE,
        height: BIG_SIZE * 1.72
    },
    horizontal : {
        shape: 'Bed.Horizontal',
        width: BIG_SIZE * 1.72,
        height: BIG_SIZE,
    }
};
