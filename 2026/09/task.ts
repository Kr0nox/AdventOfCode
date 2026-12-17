import {Stack} from '../../base'

export async function taskOne(input: string[]): Promise<void> {
    const grid = new Grid(input)
    grid.runSimpleCompletion()
    console.log(grid.score())

    
}


export async function taskTwo(input: string[]): Promise<void> {
    const grid = new Grid(input)
    grid.runSimpleCompletion()
    grid.runComplexCompletion()
    console.log(grid.score())
}

class Grid {
    public grid: Tile[][]
    private MAX_X: number
    private MAX_Y: number

    constructor(input: string[]) {
        this.grid = input.map(i => i.split('').map(parse))
        this.MAX_X = this.grid[0].length
        this.MAX_Y = this.grid.length
    }

    public score() {
        let score = 0
        for (let x = 0; x < this.MAX_X; x++) {
            for (let y = 0; y < this.MAX_Y; y++) {
                if (!this.grid[y][x].forced) continue
                score += kindScoreMap[this.grid[y][x].forced!] * (y+1 + (x)*1000)
            }
        }
        return score
    }

    public runSimpleCompletion() {
        let hadChanges = true
        while (hadChanges) {
            hadChanges = false
            for (let x = 0; x < this.MAX_X; x++) {
                for (let y = 0; y < this.MAX_Y; y++) {
                    const tile = this.get(x,y)
                    if (tile.forced !== undefined) continue
                    const newTile = this.getNewTileSimple(x,y)
                    if (tile.options.length > newTile.options.length || newTile.forced != undefined) {
                        this.set(x,y, newTile)
                        hadChanges = true
                    }
                }
            }
        }
    }

    public runComplexCompletion() {
        
        let hadChanges = true
        let areaIndex = 0
        for (let x = 0; x < this.MAX_X; x++) {
            for (let y = 0; y < this.MAX_Y; y++) {
                const t = this.get(x,y)
                if (t.forced != undefined && t.area == undefined) {
                    this.setAreaNumber(x,y,-1,-1,areaIndex)
                    areaIndex++
                }
            }
        }
        const areaJoins = new UnionFind(areaIndex)
        while(hadChanges) {
            hadChanges = false
            
            for (let x = 0; x < this.MAX_X; x++) {
                for (let y = 0; y < this.MAX_Y; y++) {
                    const t = this.get(x,y)
                    if (!t.forced) {
                        const newForced = this.getNewForcedComplex(x,y,areaJoins)
                        if (!newForced) continue
                        const sides = tileOptions[newForced]
                        let ownArea = t.area
                        let sideAreas = sides.map(s => this.get(x+s[0],y+s[1])).filter(t => t.forced && t.area != undefined).map(a => a.area)
                        if (sideAreas.length >= 2 && areaJoins.find(sideAreas[0]!) == areaJoins.find(sideAreas[1]!)) continue
                        if (ownArea === undefined) {
                            ownArea = sideAreas[0]
                        }
                        if (ownArea === undefined) {
                            ownArea = areaJoins.add()
                        }
                        t.area = ownArea
                        for (const s of sides) {
                            const n = this.get(x+s[0],y+s[1])
                            if (ownArea !== undefined && n.area !== undefined && n.forced) {
                                areaJoins.union(ownArea, n.area) 
                            }
                            if (n.area == undefined) {
                                n.area = ownArea
                            }
                        }
                        t.forced = newForced
                        hadChanges = true
                    }
                }
            }
        }
        
        // The code above only makes sure no circles exist. now we need to find complete the loop
        for (let x = 0; x < this.MAX_X; x++) {
            for (let y = 0; y < this.MAX_Y; y++) {
                const t = this.get(x,y)
                if (!t.forced) {
                    // simple is enough, since all neighbors are there
                    t.forced = this.getNewTileSimple(x,y).forced
                }
            }
        }
    }


    private setAreaNumber(x: number,y: number,pX: number, pY:number, area: number) {
        const t = this.get(x,y)
        t.area = area
        if (!t.forced) return

        const nDirs = tileOptions[t.forced!]
        const nPos = nDirs.map(d => [d[0]+x,d[1]+y]).filter(d => d[0] != pX || d[1] != pY)
        for (const p of nPos) {
            this.setAreaNumber(p[0],p[1],x,y,area)
        }
    }

    private getNewForcedComplex(x: number, y: number, areaJoins: UnionFind): string|undefined {
        const top = this.get(x, y-1)
        const bottom = this.get(x, y+1)
        const left = this.get(x-1, y)
        const right = this.get(x+1,y)

        const forceTop = ALLOWED_TOP.includes(top.forced ?? '.')
        const forceBottom = ALLOWED_BOTTOM.includes(bottom.forced ?? '.')
        const forceLeft = ALLOWED_LEFT.includes(left.forced ?? '.')
        const forceRight = ALLOWED_RIGHT.includes(right.forced ?? '.')
        let options: string[] = ['|','-','L','F','J','7']
        if (forceTop) options = removeAll(options, ['-','F','7'])
        if (forceBottom) options = removeAll(options, ['-', 'L', 'J'])
        if (forceLeft) options = removeAll(options, ['|', 'L', 'F'])
        if (forceRight) options = removeAll(options, ['|', '7', 'J'])
        if (options.length == 1) return options[0]

        const topBlocked = top.forced && !ALLOWED_TOP.includes(top.forced)
        const bottomBlocked = bottom.forced && !ALLOWED_BOTTOM.includes(bottom.forced)
        const leftBlocked = left.forced && !ALLOWED_LEFT.includes(left.forced)
        const rightBlocked = right.forced && !ALLOWED_RIGHT.includes(right.forced)

        const _area = this.get(x,y).area 
        const area = _area !== undefined ? areaJoins.find(_area) : undefined
        const topAreaBlocked = area !== undefined && top.area !== undefined && !top.forced  && areaJoins.find(top.area) == area
        const bottomAreaBlocked = area !== undefined && bottom.area !== undefined && !bottom.forced && areaJoins.find(bottom.area) == area
        const leftAreaBlocked = area !== undefined && left.area !== undefined && !left.forced && areaJoins.find(left.area) == area
        const rightAreaBlocked = area !== undefined && right.area !== undefined && !right.forced && areaJoins.find(right.area) == area
        if (topBlocked || topAreaBlocked) options = removeAll(options, ['|', 'L', 'J'])
        if (bottomBlocked || bottomAreaBlocked) options = removeAll(options, ['|', 'F', '7'])
        if (leftBlocked || leftAreaBlocked) options = removeAll(options, ['-', 'J', '7'])
        if (rightBlocked || rightAreaBlocked) options = removeAll(options, ['-', 'F', 'L'])
        
        if (options.length == 1) return options[0]
    }


    private getNewTileSimple(x: number, y: number): Tile {
        const top = this.get(x, y-1)
        const bottom = this.get(x, y+1)
        const left = this.get(x-1, y)
        const right = this.get(x+1,y)
        const forceTop = Grid.hasOnly(['|','F','7'],top)
        const forceBottom = Grid.hasOnly(['|','J','L'],bottom)
        const forceLeft = Grid.hasOnly(['-','F','L'],left)
        const forceRight = Grid.hasOnly(['-','7','J'],right)

        if (forceTop && forceBottom) return {forced: '|', options:[]}
        if (forceLeft && forceRight) return {forced: '-', options:[]}
        if (forceTop && forceLeft) return {forced: 'J', options:[]}
        if (forceTop && forceRight) return {forced: 'L', options:[]}
        if (forceBottom && forceLeft) return {forced: '7', options:[]}
        if (forceBottom && forceRight) return {forced: 'F', options:[]}
        
        const canTop = Grid.hasOverlap(['|','F','7'], top)
        const canBottom = Grid.hasOverlap(['|','J','L'], bottom)
        const canLeft = Grid.hasOverlap(['-','F','L'], left)
        const canRight = Grid.hasOverlap(['-','7','J'], right)

        const options: string[] = []
        if (canTop && canBottom) options.push('|')
        if (canLeft && canRight) options.push('-')
        if (canTop && canLeft) options.push('J')
        if (canTop && canRight) options.push('L')
        if (canBottom && canLeft) options.push('7')
        if (canBottom && canRight) options.push('F')
        
        
        if (options.length == 1) {
            return {
                forced: options[0],
                options: []
            }
        }

        return {
            options: options
        }
    }

    private static hasOverlap(a: string[], b: Tile) {
        if (b.forced !== undefined) {
            return a.includes(b.forced)
        }
        return a.some(av => b.options.includes(av))
    }

    private static hasOnly(a: string[], b: Tile) {
        if (b.forced) {
            return a.includes(b.forced)
        }
        return b.options.every(bv => a.includes(bv))
    }

    public get(x: number, y: number): Tile {
        if (y < 0 || y >= this.MAX_Y) return {forced: '#', options: []}
        if (x < 0 || x >= this.MAX_X) return {forced: '#', options: []}
        return this.grid[y][x]
    }
    private set(x: number, y: number, v: Tile) {
        this.grid[y][x] = v
    }

    public print() {
        for (const l of this.grid) {
            console.log(l.map(c => c.forced ?? '.').join(''))
        }
    }
}

interface Tile {
    forced?: string
    options: string[],
    area?: number
}
function parse(c: string): Tile {
    if (c == '.') return {
        options: ['-','7','J', '|','F','L']
    }
    else return {forced: c, options: []}
}

const kindScoreMap: Record<string, number> = {
    '|': 2,
    '-': 3,
    'F': 5,
    '7': 7,
    'L': 11,
    'J': 13,
    '#': 0
}

const ALLOWED_TOP = ['|', '7', 'F']
const ALLOWED_BOTTOM = ['|', 'L', 'J']
const ALLOWED_LEFT = ['-', 'L', 'F']
const ALLOWED_RIGHT = ['-', 'J', '7']

const tileOptions: Record<string, number[][]> = {
    '|': [[0,1],[0,-1]],
    '-': [[1,0],[-1,0]],
    '7': [[-1,0],[0,1]],
    'J': [[-1,0],[0,-1]],
    'F': [[1,0],[0,1]],
    'L': [[1,0],[0,-1]],
    '#': []

}

function removeAll(orig: string[], toRemove: string[]) {
    return orig.filter(a => !toRemove.includes(a))
}

class UnionFind {
    private s: number[]
    private p: number[]
    constructor(private N: number) {
        this.s = Array.from({length: N}, () => 1)
        this.p = Array.from({length: N}, (_, i) => i)
    }

    public union(x: number, y: number) {
        const rx = this.find(x)
        const ry = this.find(y)
        if (rx == ry) return

        if (this.s[rx] >= this.s[ry]) {
            this.p[ry] = rx
            this.s[rx] += this.s[ry]
        } else {
            this.p[rx] = ry
            this.s[ry] += this.s[rx]
        }
    }

    public find(x: number) {
        let r = x
        while (this.p[r] != r) {
            r = this.p[r]
        }
        while (this.p[x] != r) {
            const y = this.p[x]
            this.p[x] = r
            x = y
        }
        return r
    }
    public add() {
        this.s.push(1)
        this.p.push(this.N)
        this.N++
        return this.N-1
    }
}