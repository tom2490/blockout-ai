namespace Blockout.Client.Shared;

public class GameGrid {
    public int[,,] Grid { get; set; }
    public int Width { get; set; } = 5;
    public int Height { get; set; } = 10;
    public int Depth { get; set; } = 20;

    public GameGrid() {
        Grid = new int[Width, Height, Depth];
    }

    public bool IsLayerFull(int y) {
        for (int x = 0; x < Width; x++) {
            for (int z = 0; z < Depth; z++) {
                if (Grid[x, y, z] == 0) return false;
            }
        }
        return true;
    }

    public void ClearLayer(int y) {
        for (int x = 0; x < Width; x++) {
            for (int z = 0; z < Depth; z++) {
                Grid[x, y, z] = 0;
            }
        }
        for (int i = y; i < Height - 1; i++) {
            for (int x = 0; x < Width; x++) {
                for (int z = 0; z < Depth; z++) {
                    Grid[x, i, z] = Grid[x, i + 1, z];
                }
            }
        }
    }
}