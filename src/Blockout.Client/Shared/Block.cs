namespace Blockout.Client.Shared;

public class Block {
    public List<BlockCell> Cells { get; set; } = new();

    public void RotateX() {
        foreach (var cell in Cells) {
            int y = cell.Y, z = cell.Z;
            cell.Y = -z;
            cell.Z = y;
        }
    }

    public void RotateY() {
        foreach (var cell in Cells) {
            int x = cell.X, z = cell.Z;
            cell.X = -z;
            cell.Z = x;
        }
    }

    public void RotateZ() {
        foreach (var cell in Cells) {
            int x = cell.X, y = cell.Y;
            cell.X = -y;
            cell.Y = x;
        }
    }
}