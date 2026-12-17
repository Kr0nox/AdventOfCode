export async function taskOne(input: string[]): Promise<void> {
    const maxY = input.length
    const maxX = input[0].length
    let c = 0
    for (let y = 0; y < maxY; y++) {
        for (let x = 0; x < maxX; x++) {
            if (input[y][x] != '#') continue

            let l = 1;
            while (x + l < maxX && y + l < maxY) {
                if (checkSquareSimple(input, x, y, l)) c++
                l++
            }
        }
    }
    console.log(c)

}

export async function taskTwo(input: string[]): Promise<void> {
    const maxY = input.length
    const maxX = input[0].length
    let c = 0
    for (let y = 0; y < maxY; y++) {
        for (let x = 0; x < maxX; x++) {
            if (input[y][x] != '#') continue

            let l = 1;
            while (x + l < maxX && y + l < maxY) {
                if (checkSquareSimple(input, x, y, l)) c++
                l++
            }

            for (let y2 = y + 1; y2 < maxY; y2++) {
                for (let x2 = 0; x2 < maxX; x2++) {
                    if (input[y2][x2] != '#') continue
                    const xD = x2-x
                    const yD = y2-y
                    const l2 = (xD+yD)/2
                    if (l2 != Math.round(l2) || l2 <= 0) continue
                    const l1 = yD - l2
                    if (l1 <= 0) continue
                    if (checkSquare(x,y,l1,l2)) {
                        c++
                    }
                }
            }
            
        }
    }
    console.log(c)

    function checkSquare(x: number, y: number, l1: number, l2: number) {
        return input[y]?.[x] == '#' && input[y+l1]?.[x+l2] == '#' && input[y+l1+l2]?.[x+l2-l1] == '#' && input[y+l2]?.[x-l1] == '#'
    }
}


    function checkSquareSimple(input: string[], x: number, y: number, l: number) {
        return input[y][x] == '#' && input[y+l][x] == '#' && input[y+l][x+l] == '#' && input[y][x+l] == '#'
    }