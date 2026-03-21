$headers = @{
    'Authorization' = 'Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJhdWQiOiI5NGQ1OWNlZi1kYmI4LTRlYTUtYjE3OC1kMjU0MGZjZDY5MTkiLCJqdGkiOiI5MzNjN2M2MWZjODE3MWE4ZDI0MzVlNGU3Y2IxNWYwZTA0YzJmNGI1YWNiZTMzZGFiODk3OTM2ZWZiOWJhMDcxMzU3MTVhYjQxZTQ3ZGIyZCIsImlhdCI6MTc3MDY5MTA3Ni4xNTkwNjcsIm5iZiI6MTc3MDY5MTA3Ni4xNTkwNywiZXhwIjoxODE5NjcwNDAwLjAyOTAzLCJzdWIiOiI2NDkxNjA5Iiwic2NvcGVzIjpbXX0.bvMQtk9aZFHa24SOkDlMAiRdH2pEKQkQcv7AGO4zw2s3NRDk4PjKcMyTO7PlZvLSoAVSE9gQ1X_BQzu05Jb2F3jDui5Q2beH6ZC56itbx3uy7q-_fTLWL91hlytFxgW1VNbmgWGWHYoKEpDgDYf2pBNjFa83dkIjO4I_mo3w69TCklmucQeb-ROXy1CxsFScTyyFNvcUlo9LAJzWuzFoNeN2wWKnNxB-TqaHJ6s3vxcFn43NMXcy-quzDwskyRzEL2pvJebF6-Ggf0hMhgo9YMep9DyCLZvaZ_e0NUywnSDCFNOueu4Lku1iOY4O-g73edlWvwxRX1YMmAGMWU9yG0R6mEvpWg6N0mIPbrF7aYEVfB9xEg_1fVreF373fRyNVo7r2E0qKBhPaa4rxcvgDZR_TkXxbadU-j3cIpZiyMRCxgXsIwrhvV-hK834ns2QaITbxQFHaVyzJ6NXYTZCu70slxW8OLCYizjQuIxCDpodDh2PrIfBpOu6nAYWjwzN3iQBnk9Le-aZyKjIe1UP9smFh7L28G1PV1kTB3A85iEmyHboQQy2Niacqa8j78VdyLu0jJpnIJYqjkDibADNiq-6pUWnhhV8sufpuJosEu_mtHxMwJwTSceGHDz0rfX9E2Mlic2u9wHmMiVmjoYGvhs0VOZPXxNpkHMdZ8mJEas'
    'Accept' = 'application/vnd.api+json'
}
try {
    $response = Invoke-RestMethod -Uri 'https://api.lemonsqueezy.com/v1/variants' -Headers $headers
    $response.data | ForEach-Object { 
        Write-Host "Variant ID: $($_.id)"
        Write-Host "Name: $($_.attributes.name)"
        Write-Host "Product ID: $($_.attributes.product_id)"
        Write-Host "-------------------"
    }
} catch {
    Write-Error $_.Exception.Message
}
