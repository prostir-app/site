// The shapes scene.js, scene-hands.js and sky.js share.

/** One monitor of the hero scene and where it stands. */
export interface Mon {
	el: HTMLElement;
	/** Its place at the start: 0 in front, -1 and 1 beside it, -2 and 2 at the sides. */
	slot: number;
	bar: HTMLElement;
	face: HTMLElement;
	body: HTMLElement;
	/** Angle on the arc, degrees; positive to the right. */
	th: number;
	/** Height above the floor, px; 0 on the floor, negative above it. */
	y: number;
	/** Half its width as an angle, degrees. */
	a: number;
	w: number;
	h: number;
	/** The arc radius while it is brought close (a phone). */
	rf: number;
	/** Just dragged: the click that ends the drag does not bring it close. */
	dragged: boolean;
}

/** The scene: the view's turn, the perspective, the arc and the scale. */
export interface State {
	yaw: number;
	P: number;
	R: number;
	s: number;
	oy: number;
	cx: number;
	compact: boolean;
	focus: Mon | null;
	mons: Mon[];
}

/** What scene-hands.js works with. */
export interface Api {
	scene: HTMLElement;
	world: HTMLElement;
	live: HTMLElement;
	back: HTMLButtonElement;
	mons: Mon[];
	S: State;
	DEG: number;
	apply: (m: Mon) => void;
	setYaw: (y: number) => void;
	layout: (reset: boolean) => void;
	resolve: (m: Mon, from: number) => void;
	span: (m: Mon, n: Mon) => number;
	say: (t: string | undefined) => void;
	redraw: () => void;
}
