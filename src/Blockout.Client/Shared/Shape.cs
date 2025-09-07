namespace Blockout.Client.Components.Pages.Game;

public class Shape
{
    public List<(int x, int y, int z)> Cells { get; set; }

    private static readonly List<List<(int, int, int)>> ShapeTemplates = new()
    {
        //new() { (0, 0, 0), (1, 0, 0), (2, 0, 0), (3, 0, 0) }, // Line
        new() { (0, 0, 0), (1, 0, 0), (2, 0, 0), (0, 1, 0) }, // L-shape
        new() { (0, 0, 0), (1, 0, 0), (2, 0, 0), (1, 1, 0) }, // T-shape
        new() { (0, 0, 0), (1, 0, 0), (0, 1, 0), (1, 1, 0) }, // Square
        new() { (0, 0, 0), (1, 0, 0), (1, 1, 0), (2, 1, 0) }, // Z-shape
        new() { (0, 0, 0), (1, 0, 0), (0, 1, 0), (0, 0, 1) }, // 3D L
        new() { (0, 0, 0) }, // Single block
        new() { (0, 0, 0), (1, 0, 0), (0, 1, 0) } // Small L
    };

    public static Shape Random()
    {
        var random = new Random();
        var template = ShapeTemplates[random.Next(ShapeTemplates.Count)];
        return new Shape
        {
            Cells = new List<(int, int, int)>(template)
        };
    }

    public void RotateX()
    {
        Cells = Cells.Select(c => (c.x, -c.z, c.y)).ToList();
    }

    public void RotateY()
    {
        Cells = Cells.Select(c => (c.z, c.y, -c.x)).ToList();
    }

    public void RotateZ()
    {
        Cells = Cells.Select(c => (-c.y, c.x, c.z)).ToList();
    }
}