import { add,subtract} from "../utils/calculator.js";

//Group related test cases
describe("Calculator Tests",()=>{

    //Test addition 
    test("should add two numbers",() =>{
        expect(add(10,20)).toBe(30);
    });

    //Test subtraction
    test("should subtract two numbers",() =>{
        expect(subtract(20,10)).toBe(10);
    });
});